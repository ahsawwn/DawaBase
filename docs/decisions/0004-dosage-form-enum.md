# 0004. `DosageForm` as a Prisma enum, not a lookup table

## Context

Every `Medicine` needs a dosage form (tablet, syrup, inhaler, etc.). This
could be modeled as a fixed `enum DosageForm` in the Prisma schema, or as a
`DosageFormModel` lookup table referenced by foreign key, the same way
`Category`, `Generic`, and `Manufacturer` are modeled.

## Decision

`DosageForm` is a Postgres enum (via Prisma's `enum` type), not a table.

Dosage forms are a closed, slow-changing set defined by pharmacology, not
user- or contributor-editable data — unlike categories, generics, and
manufacturers, which grow as real medicines are added. An enum gives
compile-time type safety in TypeScript, validates at the database level, and
needs no join to filter or display.

## Consequences

- Adding a new dosage form requires a schema migration (`ALTER TYPE ... ADD
  VALUE`), not a data insert. This is acceptable because the set changes
  rarely — the current list of 16 values covers essentially all common
  forms.
- If dosage forms ever need per-value metadata (e.g. a display icon, or an
  "requires prescription" default), this decision should be revisited in
  favor of a lookup table.
