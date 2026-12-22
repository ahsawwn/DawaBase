# Changelog

All notable changes to DawaBase are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Data: 60 real medicines in three new import batches, 20 each from GSK
  Pakistan's product list, DRAP's PharmaPrice Index (with pack sizes and
  prices) and Getz Pharma's product pages. Three from each batch are
  verified against the source; the rest are served unverified. Each source
  has a curation guide in `docs/curation/sources/`.

### Changed

- API: the CSV import script is now `pnpm --filter api run data:import`, so
  pnpm's built-in `import` command no longer gets in the way.
- Data: verifications are all recorded as `ahsawwn`; the two Highnoon ones
  used `ahsan`.

### Fixed

- API: Swagger's production server pointed at `dawabase-api.onrender.com`,
  which doesn't exist; it is now `dawabase-api-77zf.onrender.com`.
- Docs: the Swagger contact link and CONTRIBUTING used the wrong GitHub
  handle.

## [0.2.0] — 2026-12-22

The Android app gains browse screens, a full redesign and community
prescription reading. The APK is attached to the release and installs over
v0.1.0.

### Added

- Mobile: Search and Browse tabs with bottom navigation.
- Mobile: list and detail screens for generics, categories and
  manufacturers. A generic lists every brand that contains it, a category its
  medicines, a manufacturer its products. Lists can be filtered by name.
- Mobile: dosage form filter chips on search, and a "Showing N of M results"
  count above the results.
- Docs: this changelog, a mobile README and a roadmap.
- Mobile: a design system: spacing, radius and motion tokens, a deeper teal
  palette, the Inter typeface (bundled, so no font downloads), and full light
  and dark themes that follow the system setting.
- Mobile: shimmering skeletons while lists and details load, and friendlier
  empty and error states with a Retry button.
- Mobile: motion. Screens fade in, the medicine name flies from its card into
  the detail header, and lists cascade in on first load. All of it is off
  when the system asks for reduced motion.
- Mobile: accessibility. Screen readers announce cards, filter chips, detail
  rows and links clearly, every control has a 48dp tap target, text and icons
  meet WCAG AA contrast in both themes, and layouts hold up at 2x text size.
- API: community prescription reading. `POST /v1/prescriptions` takes a
  photo of a prescription (JPEG or PNG, up to 5 MB, 10 uploads an hour per
  IP). The image is turned upright, stripped of metadata and stored as a
  JPEG of at most 1600 px. Anyone can add a reading that links medicines,
  vote on readings and verify one, but not vote on or verify their own.
  There are also comments, reports, and delete for the uploader. Every
  list, detail and verify response carries a "NOT medical advice"
  disclaimer (ADR-0007).
- API: admin moderation with an `X-Admin-Token` header (`ADMIN_TOKEN`):
  approve, reject or archive a prescription, and list reports. Rejected and
  archived prescriptions disappear from the public endpoints.
- Mobile: a Prescriptions tab. Browse the feed (All, Needs reading,
  Verified), upload from the camera or gallery after confirming that
  personal details are covered, zoom the image, add a reading, vote, verify,
  comment and report. The disclaimer is on every prescription screen.
- Mobile: an anonymous id per install marks your own uploads, readings and
  votes. No accounts, and the API never returns any part of it.

### Changed

- README rewritten as a landing page: live API, what's inside, API quick
  reference, local setup.
- Mobile: every screen redesigned. Medicines show as cards with a "Verified"
  badge, the detail screen groups its facts into cards with a verification
  banner (or an amber notice when unverified), and the generic, manufacturer
  and category rows open those screens. Search has a pill search bar with a
  clear button and animated filter chips; the count line reads "Showing N of
  M medicines". The browse hub, lists and detail screens use the same cards.

### Fixed

- API: rate limits counted every request as coming from Render's proxy, so
  one busy client could throttle everyone. They now count per client.
- API: error responses without an error name came back as `INTERNAL_ERROR`;
  they are now named after the status, so a 429 reads `TOO_MANY_REQUESTS`.
- Mobile: screens opened instantly with no transition, because the router
  didn't recognise the app's Material library. This affected the v0.1.0 APK.

## [0.1.0] — 2026-12-22

First public release. The API is live at
https://dawabase-api-77zf.onrender.com, and the Android APK is attached to the
release.

### Added

- NestJS REST API with Swagger UI at `/docs`.
- Prisma + PostgreSQL schema: Medicine, Generic, Category, Manufacturer,
  DataSource and ImportBatch, with dosage forms as an enum.
- Read endpoints: `/v1/medicines`, `/v1/generics`, `/v1/categories`,
  `/v1/manufacturers`, `/v1/search`, `/v1/sources`, `/v1/stats`,
  `/v1/imports` and `/v1/health`.
- Pagination, sorting and filtering (including by `verified` and `source`),
  rate limiting, response caching, request correlation ids and a uniform
  error envelope.
- Import pipeline: CSV import with dry run, diff and strict modes, a
  DataSource registry, provenance fields on every medicine, and a verify CLI.
- Data sourcing policy (ADR-0006) and a curation guide; first real data, 20
  Highnoon Laboratories medicines, all unverified.
- Flutter mobile app: medicine search and detail, with source and
  verification status. Release builds wait up to 60 seconds so free-tier cold
  starts succeed.
- Production Dockerfile and Render blueprint (`render.yaml`).
- CI on GitHub Actions: API typecheck, lint, build and e2e tests; mobile
  analyze and tests.

[Unreleased]: https://github.com/ahsawwn/DawaBase/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/ahsawwn/DawaBase/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/ahsawwn/DawaBase/releases/tag/v0.1.0
