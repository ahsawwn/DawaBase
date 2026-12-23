# manufacturer-gsk-pk: GSK Pakistan

## Source check

**Approved under [ADR-0006](../../decisions/0006-data-sourcing-policy.md)**,
for facts only.

- Public page, no login. `robots.txt` allows everything.
- The [terms of use](https://pk.gsk.com/en-pk/terms-of-use/) allow copying
  only for "personal and non-commercial use". We rely on ADR-0006's view
  that product facts aren't covered; remove the data at once if GSK asks.
- Checked: 2026-12-22

## Products A-Z

<https://pk.gsk.com/en-pk/products/products-a-z/>: one list of all
products, with filters for product area and first letter.

| Shown on the page | CSV column | Notes |
|-------------------|------------|-------|
| Trademark | `name`, `dosageForm` | Combined, e.g. `Amoxil 500mg Capsules`; split it |
| Generic | `generic`, `strength` | Combined, e.g. `Amoxycillin 500mg; Clavulanic Acid 125mg` |
| Product area | none | `General medicines` or `Vaccines`; not a therapeutic category |

The list doesn't show pack size, price or product codes, so leave those
blank.

### Gotchas

- Ingredients are separated by either `;` or `,`.
- Some trademarks don't include a strength or form, so take the strength
  from the Generic column. If the form isn't shown, leave the product out.
- For combinations, the number in the trademark is the total:
  `Augmentin 625mg` is 500 mg + 125 mg. Use the number in the trademark, as
  the existing records do.

- Products don't link to pages of their own (checked 2026-12-22), so use the
  list's address as `sourceUrl` on every row.
- The page uses BP spellings and salt names, e.g. `Amoxycillin as
  Amoxycillin Trihydrate B.P`. Reuse the generic already in
  `GET /v1/generics` when it is the same ingredient.
- Some brands now belong to other companies but are still listed here, e.g.
  Keppra (UCB).

## Batch 1 notes

First accessed 2026-12-22, from one fetch of the list: 160 products (156
general medicines, 4 vaccines).

- **Extracted:** `name` and `dosageForm` from Trademark; `generic` and
  `strength` from Generic.
- **Left blank:** `packSize`, `pricePkr` and `sourceRecordId` (not shown);
  `category` (Product area isn't a therapeutic class); `description`.
- **Chosen:** 20 single-ingredient rows whose form and strength are both
  shown. Left out combinations, vaccines, rows without a form, and brands
  that already exist as demo records (Amoxil 500 mg, Augmentin 625 mg,
  Ventolin Syrup, Calpol, Capoten).

Sample row:

```csv
Zyrtec,Cetirizine Dihydrochloride,GSK Pakistan,,TABLET,10 mg,,,,manufacturer-gsk-pk,,https://pk.gsk.com/en-pk/products/products-a-z/
```

**Spot-check next time:** whether Keppra is still marketed by GSK in
Pakistan; Lanoxin lists one strength only; and, since nothing on the page
shows pack sizes, find them elsewhere before filling `packSize`.

## Categories

The source doesn't give a usable category. Categories for this batch were
curator-assigned on 2026-12-23. See [categories.md](../categories.md).

## Automated refresh

This source has an adapter, [`manufacturer-gsk-pk.adapter.ts`](../../../apps/api/src/adapters/manufacturer-gsk-pk.adapter.ts).
It reads the Products A-Z page (one request), and updates only medicines already imported
([ADR-0008](../../decisions/0008-data-refresh-policy.md)):

```bash
pnpm --filter api run data:refresh --source=manufacturer-gsk-pk --dry-run
```

New products it finds are reported, not imported; add them here with a
curated CSV.

## Imports

| Batch | Database | File | Rows | Verified |
|-------|----------|------|------|----------|
| 1, 2026-12-22 | Local development, import batches #689 and #690 | `apps/api/prisma/import/real-manufacturer-gsk-pk-001.csv` | 20 created; re-import 20 skipped | Ceporex 250 mg/5 ml syrup, Lamictal 100 mg, Zyrtec 10 mg |
| 1, 2026-12-23 | Production (Render), import batch #4 | `apps/api/prisma/import/real-manufacturer-gsk-pk-001.csv` | 20 created | Ceporex 250 mg/5 ml syrup, Lamictal 100 mg, Zyrtec 10 mg |

Batch and medicine IDs differ between databases, so import the same file on
each database and verify rows there. Verification on one database does not
carry over to another.
