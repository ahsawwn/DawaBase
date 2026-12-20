# 0005. Data provenance and verification model

## Context

DawaBase's value depends on data trustworthiness. Every medicine claim
(name, price, dosage form) needs a defensible origin, and curators must
be able to review and approve entries separately from the automated
pipeline that ingests them.

## Decision

Provenance and trust are tracked at three levels:

1. `DataSource` — a registry of the origins DawaBase trusts (manufacturer
   catalogues, DRAP, PPMA), each with a license type and a trusted flag.
2. `Medicine.sourceId` / `sourceUrl` / `sourceRecordId` — per-record
   provenance, so any field can be traced back to where it came from.
3. `Medicine.verified` + `verifiedAt` + `verifiedBy` — a human review
   flag, set by a curator via the `verify` CLI after spot-checking a
   record against its source.

Verification policy:

- Imported rows default to `verified = false`.
- A curator verifies a record after spot-checking it against the source.
- Auto-overwrite of verified records is forbidden: the import pipeline
  always skips a verified record (`SKIP_VERIFIED`), even if the
  incoming row's fields differ from what's stored.
- To update a verified record, a curator first un-verifies it
  (`pnpm --filter api verify <id> --unverify --by=<initials>`),
  re-imports, then re-verifies.

Every import run is logged in `ImportBatch`, independent of whether any
individual row's data is later verified — the audit trail and the trust
flag are separate concerns.

## Consequences

- Writes to already-trusted data are human-gated; nothing in the
  pipeline can silently overwrite a verified record.
- The API can filter on `verified = true` to serve only trusted data,
  or on `source` / `sourceId` to scope to one origin.
- Provenance is auditable per row (`sourceUrl`, `sourceRecordId`) and
  per run (`ImportBatch`), but the two audits are independent: a batch
  being `SUCCEEDED` says nothing about whether its rows are verified.
- Curators are a manual bottleneck by design — see 29 Phase 1 seed
  medicines and the Phase 3 demo set, which stay the measure of how
  much of the dataset is actually trustworthy versus merely imported.
