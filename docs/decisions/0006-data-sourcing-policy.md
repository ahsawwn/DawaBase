# 0006. Data sourcing policy

## Context

[ADR-0005](0005-data-provenance.md) records where each medicine came from
and whether a human has checked it. It doesn't say which sources we may
use, or what happens when they disagree.

DawaBase republishes its data through an open API that anyone can use,
including commercially. A source being official and public therefore isn't
enough: we also need a clear basis for republishing what we take from it.

A review on 2026-12-22 found that the GSK, Pfizer and Abbott Pakistan
sites limit reuse in their terms, mostly to personal or non-commercial
use. DRAP's price index is marked "All rights reserved". DRAP's product
registry says its list "cannot be used as a reference for any purpose".

## Decision

A source must be trusted, and have a recorded basis for reuse, before its
data is imported.

### Trusted sources

A source is trusted when the data is published by one of:

| Publisher | `licenseType` |
|-----------|---------------|
| The medicine's manufacturer | `manufacturer-published` |
| A government body, such as DRAP | `government-published` |
| A recognised industry body, such as PPMA | `industry-association` |

No other `licenseType` is accepted. Forums, social media, retail
pharmacies and third-party medicine databases are not trusted sources.

### Basis for reuse

`licenseType` and `isTrusted` describe who published the data. Neither
means we may republish it. That depends on what the source says:

| The source | What we may import |
|------------|--------------------|
| Allows republishing, in its terms or by written consent | What the permission covers |
| Has no terms or notice restricting reuse of its data | Basic facts only, without asking first |
| Has terms or a notice restricting reuse | Nothing, until it gives written consent |

A general copyright line such as "All rights reserved" doesn't count as a
restriction here. Terms that we can't read do.

**Basic facts** are the brand name, generic name, manufacturer, dosage
form, strength, pack size, price and product code. Never copy
descriptions, images, leaflets or other wording. Take only the records we
need, and link each one to its page.

Record the basis in `docs/curation/sources/<source-code>.md` before the
first import: which row above applies, a link to the terms or details of
the consent, any conditions, and the date checked. When importing without
consent, also tell the publisher and offer to correct or remove entries.

This is a project policy, not legal advice. It rests on the view that basic
product facts can be reused, which hasn't been confirmed by a lawyer.

### Removal on request

If a publisher asks us to remove its data, we do so promptly and without
argument. We delete its records, including verified ones, stop importing
from it, and note the request in its source guide.

### Imports

- Each import file contains data from one source, so that
  `ImportBatch.sourceId` identifies it.
- Every run that starts processing a file creates one `ImportBatch` with
  its counts and errors. Dry runs, and files that can't be read or parsed,
  don't create one.
- A value the source doesn't show is left blank. Values are never guessed
  or filled in from another source.

### Verification and what the API serves

- **Imported data is live immediately.** The API serves unverified records
  as well as verified ones. `verified` is a signal, not a gate:
  - `verified: false` means imported or sample data that no curator has
    checked.
  - `verified: true` means a curator compared the record with its source.
- Every full medicine record includes `verified`, and `GET /v1/stats`
  reports both totals. Consumers that need checked data only should use
  `GET /v1/medicines?verified=true`.
- `GET /v1/search`, and the short medicine lists on generics, categories and
  manufacturers, don't include `verified` yet. They should.
- Only a human curator sets `verified = true`. The import pipeline never
  does.
- A curator may verify a whole batch, but must give the reason and what was
  checked in a commit message. The verify CLI doesn't store a reason.
- Imports always skip verified records. To change one, a curator
  un-verifies it, re-imports, then verifies it again.

### Updates

Prices change, so a source can be re-imported monthly with fresh data.
Only unverified records are updated. Each file must be complete, including
the source columns: an empty or missing `category`, `packSize`, `pricePkr`
or `description` clears the stored value, and without a `sourceCode` column
new values stay credited to the old source.

### When sources disagree

- **Unverified record:** the newer import wins.
- **Verified record:** the stored record stays until a curator un-verifies
  it.

In both cases the import adds a warning to the batch's `errorLog`, naming
the two sources and the fields that differ. A warning doesn't change the
batch status.

## Consequences

- We can start with sources that don't restrict reuse, while asking the
  others for consent.
- Importing without consent carries some risk: a publisher may object, and
  its records would then have to be removed.
- The basis for reuse is enforced by review, not by code: the importer
  accepts any `sourceCode` in the registry.
- Consumers who ignore `verified` will use unchecked data. Serving only
  verified records would be safer, but would leave the API almost empty
  until curators catch up. A stricter verified-only mode can be considered
  in a later phase.
- Verified prices go out of date unless curators revisit them, since
  imports never touch them.
- Records to remove can be found by `sourceId`, as long as it is kept
  accurate.
