import 'package:material_ui/material_ui.dart';

/// The bundled font family (see pubspec.yaml).
const fontFamily = 'Inter';

/// The type scale, in Inter.
///
/// | Role                 | Size/weight |
/// | -------------------- | ----------- |
/// | display (medicine)   | 28 / w700   |
/// | headline             | 22 / w600   |
/// | title                | 18 / w600   |
/// | body large           | 16 / w400   |
/// | body medium          | 14 / w400   |
/// | label                | 12 / w500   |
/// | caption (bodySmall)  | 11 / w400   |
TextTheme dawaTextTheme({
  required Color primary,
  required Color secondary,
  required Color tertiary,
}) {
  TextStyle style(double size, FontWeight weight, Color color, {double? height, double? spacing}) =>
      TextStyle(
        fontFamily: fontFamily,
        fontSize: size,
        fontWeight: weight,
        color: color,
        height: height,
        letterSpacing: spacing,
      );

  return TextTheme(
    displaySmall: style(28, FontWeight.w700, primary, height: 1.2, spacing: -0.4),
    headlineSmall: style(22, FontWeight.w600, primary, height: 1.25, spacing: -0.2),
    titleLarge: style(18, FontWeight.w600, primary, height: 1.3),
    titleMedium: style(16, FontWeight.w600, primary, height: 1.35),
    titleSmall: style(14, FontWeight.w600, primary, height: 1.4),
    bodyLarge: style(16, FontWeight.w400, primary, height: 1.5),
    bodyMedium: style(14, FontWeight.w400, primary, height: 1.45),
    bodySmall: style(11, FontWeight.w400, tertiary, height: 1.4),
    labelLarge: style(14, FontWeight.w500, primary),
    labelMedium: style(12, FontWeight.w500, secondary),
    labelSmall: style(11, FontWeight.w500, tertiary, spacing: 0.8),
  );
}
