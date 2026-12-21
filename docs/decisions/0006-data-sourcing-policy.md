# 0006. Data sourcing policy

## Context

[ADR-0005](0005-data-provenance.md) records where each medicine came from
and whether a human has checked it. It doesn't say which sources we may
use, or what happens when they disagree.

DawaBase republishes its data through an open API that anyone can use,
including commercially. A source being official and public therefore isn't
enough: we also need the right to republish what we take from it.

A review on 2026-12-22 found that the GSK, Pfizer and Abbott Pakistan
sites limit reuse in their terms, mostly to personal or non-commercial
use. DRAP's price index is marked "All rights reserved". DRAP's product
registry says its list "cannot be used as a reference for any purpose".

## Decision

A source must be both trusted and permitted before its data is imported.

### Trusted sources

A source is trusted when the data is published by one of:

| Publisher | `licenseType` |
|-----------|---------------|
| The medicine's manufacturer | `manufacturer-published` |
| A government body, such as DRAP | `government-published` |
| A recognised industry body, such as PPMA | `industry-association` |

No other `licenseType` is accepted. Forums, social media, retail
pharmacies and third-party medicine databases are not trusted sources.

### Permission to republish

`licenseType` and `isTrusted` describe who published the data. Neither
means we may republish it. Permission is recorded separately, in
`docs/curation/sources/<source-code>.md`, before the first import:

- **Basis:** published terms that allow republishing, or written consent
  from the publisher.
- **Evidence:** a link to the terms, or who gave consent and when.
- **Scope:** the fields covered, and any conditions such as attribution.
- **Date checked.**

The permission must cover republishing through an open API, including
commercial use by API users. If the terms are missing, unclear or can't be
read, the source is treated as not permitted.

As of 2026-12-22, no source in the registry has a recorded permission, so
no real data may be imported yet.

### Imports

- Each import file contains data from one source, so that
  `ImportBatch.sourceId` identifies it.
- Every run that starts processing a file creates one `ImportBatch` with
  its counts and errors. Dry runs, and files that can't be read or parsed,
  don't create one.
- A value the source doesn't show is left blank. Values are never guessed
  or filled in from another source.

### Verification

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

- The dataset grows more slowly, because permission can take time to get.
- Every imported source has a documented right to be republished, which
  protects DawaBase and the people who build on it.
- Permission is enforced by review, not by code: the importer accepts any
  `sourceCode` in the registry.
- Verified prices go out of date unless curators revisit them, since
  imports never touch them.
- If a publisher withdraws permission, its records can be found by
  `sourceId` and removed.
