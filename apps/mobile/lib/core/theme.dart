import 'package:material_ui/material_ui.dart';

import 'design_tokens.dart';
import 'typography.dart';

/// DawaBase light theme.
final ThemeData lightTheme = _buildTheme(
  ColorScheme.fromSeed(seedColor: DawaColors.primary).copyWith(
    primary: DawaColors.primary,
    onPrimary: DawaColors.onPrimary,
    secondary: DawaColors.primary,
    surface: DawaColors.bgLight,
    onSurface: DawaColors.textPrimaryLight,
    onSurfaceVariant: DawaColors.textSecondaryLight,
    surfaceContainerLowest: DawaColors.surfaceLight1,
    surfaceContainerLow: DawaColors.surfaceLight1,
    surfaceContainer: DawaColors.surfaceLight1,
    surfaceContainerHigh: DawaColors.surfaceLight2,
    surfaceContainerHighest: DawaColors.surfaceLight2,
    outline: DawaColors.textTertiaryLight,
    outlineVariant: DawaColors.outlineLight,
  ),
  DawaSemanticColors.light,
);

/// DawaBase dark theme.
final ThemeData darkTheme = _buildTheme(
  ColorScheme.fromSeed(seedColor: DawaColors.primary, brightness: Brightness.dark).copyWith(
    primary: DawaColors.primaryDark,
    onPrimary: DawaColors.onPrimaryDark,
    secondary: DawaColors.primaryDark,
    surface: DawaColors.bgDark,
    onSurface: DawaColors.textPrimaryDark,
    onSurfaceVariant: DawaColors.textSecondaryDark,
    surfaceContainerLowest: DawaColors.surfaceDark1,
    surfaceContainerLow: DawaColors.surfaceDark1,
    surfaceContainer: DawaColors.surfaceDark1,
    surfaceContainerHigh: DawaColors.surfaceDark2,
    surfaceContainerHighest: DawaColors.surfaceDark2,
    outline: DawaColors.textTertiaryDark,
    outlineVariant: DawaColors.outlineDark,
  ),
  DawaSemanticColors.dark,
);

ThemeData _buildTheme(ColorScheme scheme, DawaSemanticColors semantic) {
  final textTheme = dawaTextTheme(
    primary: scheme.onSurface,
    secondary: semantic.textSecondary,
    tertiary: semantic.textTertiary,
  );
  final isDark = scheme.brightness == Brightness.dark;

  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: scheme.surface,
    fontFamily: fontFamily,
    textTheme: textTheme,
    extensions: [semantic],
    appBarTheme: AppBarThemeData(
      backgroundColor: scheme.surface,
      foregroundColor: scheme.onSurface,
      elevation: 0,
      scrolledUnderElevation: 0,
      surfaceTintColor: Colors.transparent,
      centerTitle: false,
      titleTextStyle: textTheme.titleLarge,
    ),
    cardTheme: CardThemeData(
      color: scheme.surfaceContainer,
      surfaceTintColor: Colors.transparent,
      elevation: isDark ? 0 : 1,
      shadowColor: scheme.shadow.withValues(alpha: 0.10),
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(DawaRadius.lg)),
    ),
    inputDecorationTheme: InputDecorationThemeData(
      filled: true,
      fillColor: semantic.surface2,
      hintStyle: textTheme.bodyMedium?.copyWith(color: semantic.textTertiary),
      contentPadding: const EdgeInsets.symmetric(horizontal: DawaSpacing.lg, vertical: DawaSpacing.md),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(DawaRadius.pill),
        borderSide: BorderSide.none,
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(DawaRadius.pill),
        borderSide: BorderSide.none,
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(DawaRadius.pill),
        borderSide: BorderSide(color: scheme.primary, width: 1.5),
      ),
    ),
    chipTheme: ChipThemeData(
      backgroundColor: semantic.surface2,
      selectedColor: scheme.primary,
      labelStyle: textTheme.labelLarge?.copyWith(color: semantic.textSecondary),
      secondaryLabelStyle: textTheme.labelLarge?.copyWith(color: scheme.onPrimary),
      side: BorderSide.none,
      shape: const StadiumBorder(),
      padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.lg, vertical: DawaSpacing.sm),
      showCheckmark: false,
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: scheme.surfaceContainer,
      surfaceTintColor: Colors.transparent,
      indicatorColor: scheme.primary.withValues(alpha: isDark ? 0.24 : 0.14),
      elevation: 0,
      height: 68,
      labelTextStyle: WidgetStateProperty.resolveWith(
        (states) => textTheme.labelMedium?.copyWith(
          color: states.contains(WidgetState.selected) ? scheme.primary : semantic.textSecondary,
          fontWeight: states.contains(WidgetState.selected) ? FontWeight.w600 : FontWeight.w500,
        ),
      ),
      iconTheme: WidgetStateProperty.resolveWith(
        (states) => IconThemeData(
          color: states.contains(WidgetState.selected) ? scheme.primary : semantic.textSecondary,
        ),
      ),
    ),
    snackBarTheme: SnackBarThemeData(
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(DawaRadius.md)),
    ),
    dividerTheme: DividerThemeData(color: scheme.outlineVariant, space: 1, thickness: 1),
    listTileTheme: ListTileThemeData(iconColor: semantic.textSecondary),
    pageTransitionsTheme: const PageTransitionsTheme(
      builders: {
        TargetPlatform.android: FadeForwardsPageTransitionsBuilder(),
        TargetPlatform.iOS: FadeForwardsPageTransitionsBuilder(),
      },
    ),
  );
}
