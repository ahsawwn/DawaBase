# Changelog

All notable changes to DawaBase are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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

- Mobile: screens opened instantly with no transition, because the router
  didn't recognise the app's Material library. This affects the v0.1.0 APK.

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

[Unreleased]: https://github.com/ahsawwn/DawaBase/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/ahsawwn/DawaBase/releases/tag/v0.1.0
