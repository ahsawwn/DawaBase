# DawaBase mobile app

The Flutter app for [DawaBase](../../README.md): search Pakistani medicines,
filter by dosage form, browse by generic, category or manufacturer, and see
each medicine's details with its source and verification status. It reads
everything from the DawaBase API.

For the API, local database setup and contributing, see the
[root README](../../README.md).

## Screens

- **Search** (tab): search as you type, dosage form filter chips, result count.
- **Browse** (tab): entry points to Generics, Categories and Manufacturers.
- **Generic, category and manufacturer lists**: every row, filterable by name.
- **Generic, category and manufacturer details**: the medicines under each.
- **Medicine detail**: generic, manufacturer, strength, pack size, price when
  known, and the source link with its verification status.

## Run it

Prerequisites: the Flutter SDK (CI uses 3.50.3) and the API running locally
(see the root README), or the live API.

```bash
flutter pub get

# Android emulator, local API:
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000
# iOS simulator, local API:
flutter run --dart-define=API_BASE_URL=http://localhost:3000
# Any device, live API:
flutter run --dart-define=API_BASE_URL=https://dawabase-api-77zf.onrender.com
```

Without `--dart-define`, the app uses `http://10.0.2.2:3000`. Plain HTTP is
allowed only in Android debug builds and for local addresses on iOS.

Release APK against the live API (PowerShell):

```powershell
.\scripts\build-release.ps1 -ApiUrl https://dawabase-api-77zf.onrender.com
# → build/app/outputs/flutter-apk/app-release.apk
```

## Checks

```bash
flutter analyze
flutter test
dart run build_runner build   # after changing a freezed model
```

## How it's built

- **State:** Riverpod. Each feature has a repository provider, a list
  provider and a detail provider; search is debounced 350 ms, filter changes
  apply immediately.
- **HTTP:** Dio, with timeouts long enough for a free-tier cold start (30 s
  connect, 60 s receive). API errors become `ApiException` with a message
  safe to show.
- **Models:** freezed + json_serializable. Generated files are committed.
- **Navigation:** go_router. The two tabs live in a `StatefulShellRoute`;
  detail screens open on the root navigator, without the bottom bar.
- **UI:** Material 3 via the `material_ui` package, which replaces the
  deprecated `package:flutter/material.dart` on this SDK
  ([ADR-0002](../../docs/decisions/0002-material-ui.md)).

## Layout

```
lib/
  main.dart             app entry: ProviderScope + MaterialApp.router
  core/                 env, Dio client and ApiException, router, main shell, theme
  features/
    medicines/          search and detail: models, repository, providers, screens, widgets
    generics/           generic list and detail, plus the shared MedicineSummary model
    categories/         category list and detail
    manufacturers/      manufacturer list and detail
    browse/             Browse tab and the list/detail widgets the three features share
  shared/
    utils/              dosage form formatter
    widgets/            ErrorView, EmptyView
    formatters.dart     date and price formatting
test/                   unit and widget tests; fakes in test/support/
scripts/                build-release.ps1
```
