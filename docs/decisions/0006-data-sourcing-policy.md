# 0006. Data sourcing policy

## Context

[ADR-0005](0005-data-provenance.md) records where each medicine came from
and whether a human has checked it. It doesn't say which sources we may
use, or what happens when they disagree.

DawaBase republishes its data through an open API that anyone can use,
including commercially. Its data is factual: names, strengths, forms, pack
sizes and prices published on public manufacturer, government and industry
pages. Facts aren't creative work, and open medicine databases generally
build on public sources without asking each one for permission.

A review on 2026-12-22 found that some manufacturer sites (GSK, Pfizer,
Abbott Pakistan) limit reuse of their content in their terms, and that
DRAP's product registry calls itself provisional and says it "cannot be
used as a reference for any purpose". Those notes are recorded in each
source's guide.

## Decision

Data may be imported from any trusted source, without prior permission, as
long as we follow the rules below.

### Trusted sources

A source is trusted, and approved, when the data is published by one of:

| Publisher | `licenseType` |
|-----------|---------------|
| The manufacturer, on its own website | `manufacturer-published` |
| A government body, such as DRAP or a provincial health department | `government-published` |
| A recognised industry body, such as PPMA | `industry-association` |

No other `licenseType` is accepted. Forums, social media, retail
pharmacies and third-party medicine databases are not trusted sources.

### Rules

- **No prior permission needed.** We don't require written permission to
  import factual data from a public manufacturer, government or industry
  page.
- **Facts only.** We copy the name, generic name, manufacturer, strength,
  dosage form, pack size, price and product code. We never copy marketing
  text or images, and a description is at most one sentence.
- **Attribution.** Every real-data row has a `sourceCode` and a `sourceUrl`.
  The importer doesn't enforce this, so reviewers check it.
- **Removal on request.** If a source asks us to remove its data, we do so
  within 24 hours and without argument. We delete its records, including
  verified ones, stop importing from it, and note the request in its source
  guide.
- **Public pages only.** We never collect data from behind a login or
  paywall, or from pages that `robots.txt` tells crawlers to avoid.

Each source's guide in `docs/curation/sources/` records what was checked,
including its terms and `robots.txt`, and when.

This is a project policy, not legal advice.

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
- Every response that lists a medicine includes `verified`, and
  `GET /v1/stats` reports both totals. In `GET /v1/search` it is under
  `extra`. Consumers that need checked data only should use
  `GET /v1/medicines?verified=true`.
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

- Real data can be added without waiting for permission from each source.
- A source may object, especially one whose terms limit reuse. We then
  remove its data within 24 hours.
- These rules are enforced by review, not by code: the importer accepts any
  `sourceCode` in the registry, and doesn't require a `sourceUrl`.
- Consumers who ignore `verified` will use unchecked data. Serving only
  verified records would be safer, but would leave the API almost empty
  until curators catch up. A stricter verified-only mode can be considered
  in a later phase.
- Verified prices go out of date unless curators revisit them, since
  imports never touch them.
- Records to remove can be found by `sourceId`, as long as it is kept
  accurate.
