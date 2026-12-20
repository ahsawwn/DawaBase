# 0003. Domain schema for medicines, generics, categories, manufacturers

## Context

DawaBase needs to model real-world medicine data for Pakistan: a medicine is
sold under a brand name, contains one or more active ingredients (generics),
comes from a manufacturer, is dispensed in a specific dosage form and
strength, and optionally belongs to one or more therapeutic categories.

## Decision

- `Medicine` represents a specific SKU — a brand name at a given strength and
  dosage form (e.g. "Panadol 500mg tablet"). "Panadol syrup" is a separate
  `Medicine` row, not a variant of the same row.
- `Category` is optional on `Medicine` (`categoryId Int?`) because some
  medicines plausibly span multiple therapeutic categories, and not every
  medicine needs one at seed time.
- `strength` and `packSize` are strings, not numeric columns, because real
  values don't parse as a single number or fixed unit — e.g. `"120 mg/5 ml"`,
  `"200,000 IU"`, `"10 tablets"`, `"60 ml"`.
- `pricePkr` is `Decimal`, never `Float` — money is never represented as a
  binary float. Prisma serializes `Decimal` as a JSON string, so API
  consumers must parse it explicitly rather than assume a JSON number.
- `Generic` has a one-to-many relationship with `Medicine` (a generic can
  appear in many brand medicines). For Phase 1, a medicine has exactly one
  `Generic`. Combination drugs (e.g. "Amoxicillin + Clavulanic Acid") are
  represented as a single `Generic` row whose name contains the combination,
  rather than a many-to-many join. If combination drugs become common or
  need to be queried by individual active ingredient, a `MedicineGeneric`
  join table can be introduced later.
- `@@unique([name, manufacturerId, strength, dosageForm])` on `Medicine`
  prevents duplicate rows from re-imports or re-seeding, while deliberately
  excluding `packSize` — different pack sizes of the same product are
  attributes of one row, not separate products.

## Consequences

- If "Panadol with different pack sizes should count as one product with
  multiple purchasable packs" becomes a real requirement, a `Product`/`Pack`
  model will need to be introduced above `Medicine`. Not needed for the MVP.
- Any consumer of the API must treat `pricePkr` as a string, not a number,
  to avoid floating-point precision loss.
