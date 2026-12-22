# Categories

Every medicine can have one category. Categories drive Browse → Categories
in the app and `GET /v1/categories` in the API.

**Categories are curator-assigned classification.** They are not
source-verified data, and a category may differ from what the manufacturer
writes. [ADR-0006](../decisions/0006-data-sourcing-policy.md) covers sourced
facts such as name, strength, pack size and price, which must come from the
source. A category is a curator's judgement about where a medicine belongs,
based mainly on its generic.

## Taxonomy

| Category | Covers |
|----------|--------|
| Analgesic | Pain relief (NSAIDs and simple analgesics) |
| Antibiotic | Bacterial infection treatment |
| Antidiabetic | Blood glucose control |
| Antifungal | Fungal infection treatment |
| Antigout | Uric acid lowering and gout |
| Antihistamine | Allergy relief (H1 blockers) |
| Antihypertensive | Blood pressure management |
| Antiparasitic | Worm infections and antimalarial-class medicines |
| Cardiovascular | Heart and blood vessels beyond blood pressure: lipid-lowering, antiplatelet, heart rhythm |
| Gastrointestinal | Acidity, ulcer, GI motility |
| Neurological | Epilepsy, nerve pain and other nervous-system conditions |
| Psychiatric | Anxiety, depression, mood disorders |
| Respiratory | Asthma, COPD, respiratory conditions |
| Urological | Prostate and urinary conditions |
| Vitamin & Supplement | Vitamins, minerals, supplements |

The list lives in [`apps/api/prisma/seed.ts`](../../apps/api/prisma/seed.ts).
To add a category, add it there with a one-line description and run
`pnpm --filter api exec prisma db seed` on local development. The seed
upserts categories by name and never changes existing medicines.

Don't run the seed on production: it would add the demo medicines. Insert a
new category there with SQL instead:

```sql
INSERT INTO "Category" (name, description, "updatedAt")
VALUES ('<Name>', '<description>', now())
ON CONFLICT (name) DO NOTHING;
```

Add the category before importing a CSV that uses it. An import creates any
category it doesn't find, but without a description.

## Choosing a category

- Go by the generic's main use. Losartan is `Antihypertensive`, cetirizine
  is `Antihistamine`.
- Where a generic has several common uses, choose the main one and note the
  choice in the CSV's comment block. Examples from the first batches:
  - Aspirin 150 mg (Loprin) → `Cardiovascular`, because it's a heart-protection dose
  - Pregabalin (Hilin) → `Neurological`
  - Hydroxyzine (Atarax) → `Antihistamine`
  - Misoprostol (Prosotec) → `Gastrointestinal`
  - Hydroxychloroquine (Aksovir) → `Antiparasitic`, from its drug class
- If you can't tell what a medicine is, leave `category` blank. A blank is
  better than a guess.
- Don't copy a source's own grouping unless it matches ours. DRAP's
  "Category" is a pricing group, and the manufacturers' therapeutic areas
  are broader than our categories.

## Adding categories to a batch

**New batch:** fill in `category` for each row before the import, and add
this line to the comment block:

```
# Categories assigned by curator review <date>, not taken from the source. See
# docs/curation/categories.md.
```

**Existing batch:** update the CSV, then:

- **Unverified medicines:** import the CSV again. The import updates the
  category.
- **Verified medicines:** the import skips them. Set the category with SQL.
  A category isn't a sourced fact, so changing it doesn't need the
  un-verify step that ADR-0006 requires for sourced fields. Leave
  `verified` and `verifiedBy` as they are.

Keep `category` filled in for every later import of the same file. An empty
`category` clears the stored value on unverified medicines.

## History

On 2026-12-23 seven categories were added: Antihistamine, Cardiovascular,
Neurological, Antifungal, Antiparasitic, Antigout and Urological. The 80
medicines in the first four real batches were given categories that day:

- 69 unverified medicines by re-importing the CSVs
- 11 verified medicines by SQL

| Category | Medicines from the first four batches |
|----------|------------------------|
| Antibiotic | 15 |
| Antihypertensive | 10 |
| Neurological | 10 |
| Antihistamine | 9 |
| Cardiovascular | 9 |
| Gastrointestinal | 7 |
| Antidiabetic | 6 |
| Psychiatric | 4 |
| Respiratory | 3 |
| Antiparasitic | 3 |
| Antigout | 2 |
| Antifungal | 1 |
| Urological | 1 |
