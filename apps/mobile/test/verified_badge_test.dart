import 'package:dawabase/core/design_tokens.dart';
import 'package:dawabase/core/theme.dart';
import 'package:dawabase/features/medicines/widgets/medicine_list_tile.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

Future<void> _pumpCard(WidgetTester tester, {required bool verified, ThemeData? theme}) => tester.pumpWidget(
  MaterialApp(
    theme: theme ?? lightTheme,
    home: Scaffold(
      body: MedicineCard(
        id: 1,
        name: 'Axesom',
        strength: '20 mg',
        dosageForm: 'CAPSULE',
        manufacturer: 'Highnoon Laboratories',
        verified: verified,
      ),
    ),
  ),
);

void main() {
  testWidgets('a verified medicine card shows the badge: icon and word', (tester) async {
    await _pumpCard(tester, verified: true);
    expect(find.byType(VerifiedBadge), findsOneWidget);
    expect(find.descendant(of: find.byType(VerifiedBadge), matching: find.byIcon(Icons.verified)), findsOneWidget);
    expect(find.text('Verified'), findsOneWidget);
  });

  testWidgets('an unverified medicine card shows no badge', (tester) async {
    await _pumpCard(tester, verified: false);
    expect(find.byType(VerifiedBadge), findsNothing);
    expect(find.byIcon(Icons.verified), findsNothing);
    expect(find.text('Verified'), findsNothing);
  });

  for (final (name, theme) in [('light', lightTheme), ('dark', darkTheme)]) {
    testWidgets('the badge uses the theme success color ($name)', (tester) async {
      await _pumpCard(tester, verified: true, theme: theme);
      final success = theme.extension<DawaSemanticColors>()!.success;
      expect(tester.widget<Icon>(find.byIcon(Icons.verified)).color, success);
      expect(tester.widget<Text>(find.text('Verified')).style?.color, success);
    });
  }
}
