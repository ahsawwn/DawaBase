# Curating medicine data

How real medicines get into DawaBase. The rules behind these steps are in
[ADR-0006](../decisions/0006-data-sourcing-policy.md).

Above all: **if the source doesn't show it, leave it out.** Ten correct
medicines are worth more than hundreds of doubtful ones.

## 1. Check the source

The source needs both of these before you collect anything:

- An entry in the registry (`GET /v1/sources`).
- A recorded basis for reuse, in `sources/<source-code>.md`. If the source
  restricts reuse, that means its written consent.

| Source | Can we import? | Guide |
|--------|----------------|-------|
| `manufacturer-highnoon` | Not yet; waiting for permission | [manufacturer-highnoon.md](sources/manufacturer-highnoon.md) |
| `drap` | Not without consent | [drap.md](sources/drap.md) |
| `manufacturer-gsk-pk` | Not without consent | [manufacturer-gsk-pk.md](sources/manufacturer-gsk-pk.md) |

The other registered sources have no guide:

| Source | Why (checked 2026-12-22) |
|--------|--------------------------|
| `manufacturer-abbott-pk` | No product list found; terms limit reuse |
| `manufacturer-pfizer-pk` | Terms forbid redistribution |
| `manufacturer-getz` | Site blocks automated access, so not checked |
| `manufacturer-sanofi-pk` | Site didn't respond; the company is now Hoechst Pakistan |
| `ppma` | Lists member companies; no products found |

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

**Use one row per medicine, not per pack.** Name, manufacturer, strength
and form identify a medicine; pack size doesn't. If a source lists several
packs, choose one and note the choice in the comment block. If you include
more than one, each row overwrites the one before it.

Every column is described in [importing.md](../importing.md).

## 3. Preview

```bash
pnpm --filter api run import prisma/import/real-<source-code>-001.csv --dry-run --diff
```

Nothing is written. Check that:

- there are no errors
- new medicines show `create`; an unexpected `update` means that medicine
  is already in the database
- there are no source-disagreement warnings you can't explain

Have someone confirm the preview before you import.

## 4. Import

```bash
pnpm --filter api run import prisma/import/real-<source-code>-001.csv --strict --batch-name "batch-1-<source-code>"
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
