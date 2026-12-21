# Verification checklist

Verifying a medicine means that you, a person, compared it with its source
and it matched. Imports can't change it after that, so check every item.

Open the medicine at `GET /v1/medicines/<medicine-id>` next to its
`sourceUrl`.

- [ ] `sourceUrl` opens, and shows this medicine or the list it came from
- [ ] `name` matches the source, including spelling
- [ ] `generic` lists every active ingredient
- [ ] `manufacturer` is the company the source names
- [ ] `dosageForm` is right; `OTHER` is used only when no other form fits
- [ ] `strength` matches in both number and unit (mg, mcg, g, IU, %)
- [ ] `packSize` matches, if present
- [ ] `pricePkr` matches the source today and is for that pack size, if
      present
- [ ] `sourceRecordId` matches, if the source has product codes
- [ ] The formatting follows the [curation guide](README.md#2-build-the-csv)

If everything matches:

```bash
pnpm --filter api run verify <medicine-id> --by=<your-initials>
```

If anything doesn't match, or you aren't sure, don't verify it. Fix the CSV
and import it again.

## Verifying a whole batch

```bash
pnpm --filter api run verify --batch=<batch-id> --by=<your-initials>
```

Use this only when you have checked every row, and give the reason and what
you checked in a commit message.

The command selects medicines by the time they were last changed, not by a
stored link to the batch. It therefore misses rows the import skipped, and
can include rows from another import running at the same time. Compare the
IDs it prints with the medicines you checked. To undo one, run the
single-medicine command with `--unverify`.
