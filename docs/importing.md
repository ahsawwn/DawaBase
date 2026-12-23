# Importing data

DawaBase ships with 29 demo medicines that have no source and are
unverified (see the Seeding note in the README). Real data comes in
through the CSV import pipeline described here.

## Automated refresh

Getz Pharma, GSK Pakistan and Highnoon Laboratories have source adapters
([ADR-0008](decisions/0008-data-refresh-policy.md)). An adapter reads the
source's pages and writes the same CSV a curator would, which then goes
through this import pipeline:

```
pnpm --filter api run data:refresh --source=manufacturer-getz --health    # health check only
pnpm --filter api run data:refresh --source=manufacturer-getz --dry-run   # what the import would do
pnpm --filter api run data:refresh --source=manufacturer-getz             # refresh
pnpm --filter api run data:refresh --all                                  # every adapter
```

A refresh is **update-only**: it updates medicines already imported from
that source and never creates new ones. Products the source lists but the
database doesn't have are reported as "new on source"; add them with a
curated CSV. Columns the source doesn't provide, such as `category`, are
copied from the stored record, so a refresh never clears them. The CSV is
written to the OS temp folder, or to `REFRESH_OUT_DIR`.

These three sources publish no prices, so a refresh confirms the catalogue
but doesn't update prices. Prices come from DRAP, which is still imported
by hand.

Everything below is the manual path: for sources without an adapter, for
new products, and for one-off imports.

Run an import with:

```
pnpm --filter api run data:import <path-to-csv>
```

The script is called `data:import` because pnpm has a built-in `import`
command of its own. The path is relative to `apps/api`, e.g.
`prisma/import/demo.csv`.

## Options

| Option | Effect |
|--------|--------|
| `--dry-run` | Prints what would happen. Writes nothing, not even an `ImportBatch`. |
| `--diff` | Prints the outcome of every row: `create`, `update`, `skip`, `skip-verified` or `error`. **Still imports** unless combined with `--dry-run`. |
| `--strict` | The first error rolls back the whole import. The attempt is still logged as a `FAILED` batch. |
| `--batch-name "<label>"` | Stores a label on the `ImportBatch`. |

Preview a file before importing it:

```
pnpm --filter api run data:import prisma/import/demo.csv --dry-run --diff
```

## File format

- UTF-8 CSV, comma-separated, quoted only where a value needs it
  (contains a comma, quote, or newline).
- First row is the header row.
- Lines starting with `#` are comments, and may come before the header.
  A `#` elsewhere in a line is ordinary text.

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

### Absent or empty

For `sourceCode`, `sourceRecordId` and `sourceUrl`, leaving out the column
is different from leaving it empty:

| In the file | Effect on an existing record |
|-------------|------------------------------|
| No such column in the header | Kept as is |
| Column present, value empty | Cleared |
| Column present, with a value | Set to that value |

For `category`, `packSize`, `pricePkr` and `description`, an absent column
and an empty value both clear the stored value.

If a file updates other fields but has no `sourceCode` column, the new
values stay credited to the old source. Always include `sourceCode` when
importing real data.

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

Row numbers in the log are line numbers in the file.

The log is public through `GET /v1/imports/:id`, so an unexpected database
error is stored as a short general message. The full error is printed only
in the console of whoever runs the import.

- `SUCCEEDED` — zero errors.
- `PARTIAL` — some rows errored, some succeeded.
- `FAILED` — every row errored, or a `--strict` import was rolled back.

A file that can't be read or parsed stops the import before a batch is
created.

`errorLog` also holds warnings, which have a `warning` field instead of
`error` and don't affect the status. One is logged when a row disagrees
with a record from a different source: the newer import wins, unless the
record is verified, in which case it is kept.

`ImportBatch.sourceId` is set when every valid row has the same
`sourceCode`, and left empty otherwise.

## Example CSV

The products, source and links below are made up. Use a `sourceCode` only
for data that really came from that source
(see [ADR-0006](decisions/0006-data-sourcing-policy.md)).

```csv
# Source: https://example.com/products (accessed 2026-12-22)
name,generic,manufacturer,category,dosageForm,strength,packSize,pricePkr,sourceCode,sourceRecordId,sourceUrl
Examplol,Paracetamol,Example Pharma,Analgesic,TABLET,500 mg,10 tablets,45.00,example-source,EX-001,https://example.com/products/examplol
Examplicin,Amoxicillin,Example Pharma,Antibiotic,CAPSULE,250 mg,,,example-source,EX-002,https://example.com/products/examplicin
```

For a file you can import as is, see `apps/api/prisma/import/demo.csv`. It
holds sample data with no source.
