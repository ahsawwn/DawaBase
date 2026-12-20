# 0002. Use material_ui instead of flutter/material for the mobile app

## Context

The Flutter SDK pinned for this project (3.50.1, Dart 3.14.0) deprecates
`package:flutter/material.dart` itself: the `material` library in the SDK
source (`packages/flutter/lib/material.dart`) is annotated
`@Deprecated('Use package:material_ui/material_ui.dart instead. This
feature was deprecated after v3.47.0-0.0.pre.')`. Importing
`flutter/material.dart` on this SDK makes `flutter analyze` fail with a
`deprecated_member_use` issue.

`material_ui` is a real, separately-versioned package hosted on pub.dev
(not bundled with the Flutter SDK) that the SDK nominates as the
replacement for the Material widget library.

## Decision

`apps/mobile` depends on and imports `material_ui` instead of
`flutter/material.dart` for Material widgets. The import in
`lib/main.dart` carries a comment pointing back to this ADR.

## Consequences

- Any new file that needs Material widgets must import
  `package:material_ui/material_ui.dart`, not `package:flutter/material.dart`.
- If the SDK is later downgraded below v3.47, this constraint may no
  longer apply and should be revisited.
