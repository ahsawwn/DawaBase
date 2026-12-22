import 'dart:math' as math;

import 'package:dawabase/core/design_tokens.dart';
import 'package:dawabase/core/theme.dart';
import 'package:dawabase/core/typography.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

/// WCAG 2.x contrast ratio between two opaque colors.
double contrast(Color a, Color b) {
  double channel(double v) => v <= 0.03928 ? v / 12.92 : math.pow((v + 0.055) / 1.055, 2.4).toDouble();
  double luminance(Color c) => 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
  final x = luminance(a), y = luminance(b);
  return (math.max(x, y) + 0.05) / (math.min(x, y) + 0.05);
}

Color _tint(Color c, double alpha, Color over) => Color.alphaBlend(c.withValues(alpha: alpha), over);

void main() {
  test('spacing, radius and duration scales', () {
    expect(
      [DawaSpacing.xs, DawaSpacing.sm, DawaSpacing.md, DawaSpacing.lg, DawaSpacing.xl, DawaSpacing.xxl, DawaSpacing.xxxl],
      [4, 8, 12, 16, 24, 32, 48],
    );
    expect([DawaRadius.sm, DawaRadius.md, DawaRadius.lg, DawaRadius.xl, DawaRadius.pill], [4, 8, 12, 16, 999]);
    expect(
      [DawaDuration.fast, DawaDuration.medium, DawaDuration.slow].map((d) => d.inMilliseconds),
      [150, 250, 400],
    );
  });

  test('the type scale is Inter at the agreed sizes and weights', () {
    final t = lightTheme.textTheme;
    final scale = {
      'displaySmall': (t.displaySmall, 28.0, FontWeight.w700),
      'headlineSmall': (t.headlineSmall, 22.0, FontWeight.w600),
      'titleLarge': (t.titleLarge, 18.0, FontWeight.w600),
      'titleMedium': (t.titleMedium, 16.0, FontWeight.w600),
      'bodyLarge': (t.bodyLarge, 16.0, FontWeight.w400),
      'bodyMedium': (t.bodyMedium, 14.0, FontWeight.w400),
      'bodySmall': (t.bodySmall, 11.0, FontWeight.w400),
      'labelMedium': (t.labelMedium, 12.0, FontWeight.w500),
      'labelSmall': (t.labelSmall, 11.0, FontWeight.w500),
    };
    for (final MapEntry(key: role, value: (style, size, weight)) in scale.entries) {
      expect(style?.fontFamily, fontFamily, reason: role);
      expect(style?.fontSize, size, reason: role);
      expect(style?.fontWeight, weight, reason: role);
    }
  });

  for (final (name, theme) in [('light', lightTheme), ('dark', darkTheme)]) {
    group('$name theme', () {
      final scheme = theme.colorScheme;

      test('has the brightness, teal primary and semantic colors it should', () {
        expect(theme.brightness, name == 'dark' ? Brightness.dark : Brightness.light);
        expect(scheme.primary, name == 'dark' ? DawaColors.primaryDark : DawaColors.primary);
        expect(theme.extension<DawaSemanticColors>(), name == 'dark' ? DawaSemanticColors.dark : DawaSemanticColors.light);
      });

      test('uses the fade-forwards page transition on Android and iOS', () {
        final builders = theme.pageTransitionsTheme.builders;
        expect(builders[TargetPlatform.android], isA<FadeForwardsPageTransitionsBuilder>());
        expect(builders[TargetPlatform.iOS], isA<FadeForwardsPageTransitionsBuilder>());
      });

      test('text and icons meet WCAG AA contrast', () {
        final d = theme.extension<DawaSemanticColors>()!;
        final dark = theme.brightness == Brightness.dark;
        final card = scheme.surfaceContainer;
        final nav = theme.navigationBarTheme.backgroundColor!;
        // Text needs 4.5:1; icons and other graphics 3:1.
        final pairs = <String, (Color, Color, double)>{
          'body text on card': (scheme.onSurface, card, 4.5),
          'secondary text on card': (d.textSecondary, card, 4.5),
          'tertiary text on card': (d.textTertiary, card, 4.5),
          'tertiary text on page': (d.textTertiary, scheme.surface, 4.5),
          'tertiary text on surface 2': (d.textTertiary, d.surface2, 4.5),
          'link on card': (scheme.primary, card, 4.5),
          'verified badge and banner': (d.success, _tint(d.success, dark ? .18 : .08, card), 4.5),
          'unverified notice': (d.warning, _tint(d.warning, dark ? .18 : .08, card), 4.5),
          'selected chip, filled button': (scheme.onPrimary, scheme.primary, 4.5),
          'unselected chip': (d.textSecondary, d.surface2, 4.5),
          'nav bar selected label': (scheme.primary, nav, 4.5),
          'nav bar unselected label': (d.textSecondary, nav, 4.5),
          'nav bar selected icon on indicator': (scheme.primary, _tint(scheme.primary, dark ? .24 : .14, nav), 3),
          'error icon on its tint': (scheme.error, _tint(scheme.error, .12, scheme.surface), 3),
          'empty-state icon': (d.textTertiary, d.surface2, 3),
          'browse card initial': (scheme.primary, d.surface2, 3),
        };
        for (final MapEntry(key: what, value: (fg, bg, min)) in pairs.entries) {
          final ratio = contrast(fg, bg);
          expect(ratio, greaterThanOrEqualTo(min), reason: '$what: ${ratio.toStringAsFixed(2)}:1, needs $min:1');
        }
      });
    });
  }

  testWidgets('DawaColors.of falls back by brightness when the theme has no extension', (tester) async {
    late DawaSemanticColors light, dark;
    await tester.pumpWidget(
      MaterialApp(
        theme: ThemeData(brightness: Brightness.light),
        home: Builder(builder: (c) => Text('${light = DawaColors.of(c)}')),
      ),
    );
    await tester.pumpWidget(
      MaterialApp(
        theme: ThemeData(brightness: Brightness.dark),
        home: Builder(builder: (c) => Text('${dark = DawaColors.of(c)}')),
      ),
    );
    // MaterialApp animates from the old theme to the new one.
    await tester.pumpAndSettle();
    expect(light, DawaSemanticColors.light);
    expect(dark, DawaSemanticColors.dark);
  });
}
