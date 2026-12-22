// Design tokens for DawaBase: colors, spacing, radii and motion.
//
// Semantic values used by theme.dart and the shared widgets. Raw hex codes
// live only in this file; widgets read colors from the theme or from
// [DawaColors.of].
import 'package:material_ui/material_ui.dart';

/// The 8pt spacing grid.
abstract final class DawaSpacing {
  static const double xs = 4;
  static const double sm = 8;
  static const double md = 12;
  static const double lg = 16;
  static const double xl = 24;
  static const double xxl = 32;
  static const double xxxl = 48;
}

/// Corner radii.
abstract final class DawaRadius {
  static const double sm = 4;
  static const double md = 8;
  static const double lg = 12;
  static const double xl = 16;

  /// Fully rounded ends, for chips and the search bar.
  static const double pill = 999;
}

/// Animation durations.
abstract final class DawaDuration {
  /// Taps, chip color changes.
  static const Duration fast = Duration(milliseconds: 150);

  /// Most transitions and list entrances.
  static const Duration medium = Duration(milliseconds: 250);

  /// Larger movements; the skeleton shimmer uses a multiple of this.
  static const Duration slow = Duration(milliseconds: 400);
}

/// The palette. Contrast ratios in the comments are against the surface the
/// color is used on (WCAG AA needs 4.5:1 for body text, 3:1 for large text).
abstract final class DawaColors {
  // Brand
  /// Deep teal, light theme. [onPrimary] text on it: ~5.3:1 (the old
  /// `#00897B` was ~4.3:1, below AA for body text).
  static const Color primary = Color(0xFF00796B);

  /// Light teal, dark theme. [onPrimaryDark] text on it: ~7.0:1.
  static const Color primaryDark = Color(0xFF4DB6AC);

  /// Text and icons on [primary].
  static const Color onPrimary = Color(0xFFFFFFFF);

  /// Text and icons on [primaryDark].
  static const Color onPrimaryDark = Color(0xFF00201C);

  // Semantic — light theme
  /// Verified. ~5.1:1 on white.
  static const Color success = Color(0xFF2E7D32);

  /// Unverified notices. ~5.4:1 on white.
  static const Color warning = Color(0xFF9A5B00);

  /// Informational. ~5.8:1 on white.
  static const Color info = Color(0xFF1565C0);

  // Semantic — dark theme
  /// Verified, dark theme. ~7.2:1 on [surfaceDark1].
  static const Color successDark = Color(0xFF66BB6A);

  /// Unverified notices, dark theme. ~9.8:1 on [surfaceDark1].
  static const Color warningDark = Color(0xFFFFB74D);

  /// Informational, dark theme. ~7.7:1 on [surfaceDark1].
  static const Color infoDark = Color(0xFF64B5F6);

  // Surfaces — light
  /// Screen background behind cards.
  static const Color bgLight = Color(0xFFF5F7F6);

  /// Cards.
  static const Color surfaceLight1 = Color(0xFFFFFFFF);

  /// Search bar, unselected chips, icon squares.
  static const Color surfaceLight2 = Color(0xFFEBEFEE);

  // Surfaces — dark
  /// Screen background behind cards.
  static const Color bgDark = Color(0xFF0A0A0A);

  /// Cards.
  static const Color surfaceDark1 = Color(0xFF1C1C1E);

  /// Search bar, unselected chips, icon squares.
  static const Color surfaceDark2 = Color(0xFF2C2C2E);

  // Borders
  /// Dividers and hairlines, light theme.
  static const Color outlineLight = Color(0xFFD9DFDD);

  /// Dividers and hairlines, dark theme.
  static const Color outlineDark = Color(0xFF3A3A3C);

  // Text — light
  /// Titles and body. ~17:1 on white.
  static const Color textPrimaryLight = Color(0xFF1A1C1C);

  /// Supporting text. ~9:1 on white.
  static const Color textSecondaryLight = Color(0xFF3F4947);

  /// Labels, captions. ~5.3:1 on white, ~4.9:1 on [bgLight], ~4.5:1 on
  /// [surfaceLight2].
  static const Color textTertiaryLight = Color(0xFF646E6C);

  // Text — dark
  /// Titles and body. ~15:1 on [surfaceDark1].
  static const Color textPrimaryDark = Color(0xFFECEFEE);

  /// Supporting text. ~9:1 on [surfaceDark1].
  static const Color textSecondaryDark = Color(0xFFB4BCBA);

  /// Labels, captions. ~5.7:1 on [surfaceDark1], ~4.7:1 on [surfaceDark2].
  static const Color textTertiaryDark = Color(0xFF8E9896);

  /// The semantic colors for the current brightness. Falls back to the
  /// defaults when the theme has no [DawaSemanticColors] (e.g. a bare
  /// `MaterialApp` in a widget test).
  static DawaSemanticColors of(BuildContext context) {
    final theme = Theme.of(context);
    return theme.extension<DawaSemanticColors>() ??
        (theme.brightness == Brightness.dark ? DawaSemanticColors.dark : DawaSemanticColors.light);
  }
}

/// Colors Material's [ColorScheme] has no slot for, per brightness.
@immutable
class DawaSemanticColors extends ThemeExtension<DawaSemanticColors> {
  const DawaSemanticColors({
    required this.success,
    required this.warning,
    required this.info,
    required this.textSecondary,
    required this.textTertiary,
    required this.surface2,
  });

  static const light = DawaSemanticColors(
    success: DawaColors.success,
    warning: DawaColors.warning,
    info: DawaColors.info,
    textSecondary: DawaColors.textSecondaryLight,
    textTertiary: DawaColors.textTertiaryLight,
    surface2: DawaColors.surfaceLight2,
  );

  static const dark = DawaSemanticColors(
    success: DawaColors.successDark,
    warning: DawaColors.warningDark,
    info: DawaColors.infoDark,
    textSecondary: DawaColors.textSecondaryDark,
    textTertiary: DawaColors.textTertiaryDark,
    surface2: DawaColors.surfaceDark2,
  );

  final Color success;
  final Color warning;
  final Color info;
  final Color textSecondary;
  final Color textTertiary;

  /// Search bar, unselected chips, icon squares.
  final Color surface2;

  @override
  DawaSemanticColors copyWith({
    Color? success,
    Color? warning,
    Color? info,
    Color? textSecondary,
    Color? textTertiary,
    Color? surface2,
  }) =>
      DawaSemanticColors(
        success: success ?? this.success,
        warning: warning ?? this.warning,
        info: info ?? this.info,
        textSecondary: textSecondary ?? this.textSecondary,
        textTertiary: textTertiary ?? this.textTertiary,
        surface2: surface2 ?? this.surface2,
      );

  @override
  DawaSemanticColors lerp(DawaSemanticColors? other, double t) {
    if (other == null) return this;
    return DawaSemanticColors(
      success: Color.lerp(success, other.success, t)!,
      warning: Color.lerp(warning, other.warning, t)!,
      info: Color.lerp(info, other.info, t)!,
      textSecondary: Color.lerp(textSecondary, other.textSecondary, t)!,
      textTertiary: Color.lerp(textTertiary, other.textTertiary, t)!,
      surface2: Color.lerp(surface2, other.surface2, t)!,
    );
  }
}
