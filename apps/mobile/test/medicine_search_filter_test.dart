import 'package:dawabase/features/medicines/providers/medicines_providers.dart';
import 'package:dawabase/features/medicines/screens/medicine_search_screen.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fake_medicines_repository.dart';

Future<FakeMedicinesRepository> pumpSearch(WidgetTester tester) async {
  final repo = FakeMedicinesRepository(onSearch: () async => pageOf([fakeMedicine()]));
  await tester.pumpWidget(
    ProviderScope(
      overrides: [medicinesRepositoryProvider.overrideWithValue(repo)],
      child: const MaterialApp(home: MedicineSearchScreen()),
    ),
  );
  await tester.pumpAndSettle();
  return repo;
}

bool isSelected(WidgetTester tester, String label) =>
    tester.widget<DosageFormChip>(find.widgetWithText(DosageFormChip, label)).selected;

void main() {
  testWidgets('shows the dosage form chips with All selected', (tester) async {
    await pumpSearch(tester);
    for (final label in ['All', 'Tablet', 'Capsule', 'Syrup']) {
      expect(find.widgetWithText(DosageFormChip, label), findsOneWidget);
    }
    expect(isSelected(tester, 'All'), isTrue);
    expect(isSelected(tester, 'Tablet'), isFalse);
  });

  testWidgets('every chip can be scrolled into view', (tester) async {
    await pumpSearch(tester);
    for (final label in ['Injection', 'Inhaler', 'Cream', 'Drops', 'Sachet', 'Suspension', 'Other']) {
      await tester.dragUntilVisible(
        find.widgetWithText(DosageFormChip, label),
        find.ancestor(of: find.text('All'), matching: find.byType(Scrollable)),
        const Offset(-100, 0),
      );
      expect(find.widgetWithText(DosageFormChip, label), findsOneWidget);
    }
  });

  testWidgets('selecting Tablet searches with dosageForm TABLET', (tester) async {
    final repo = await pumpSearch(tester);
    await tester.tap(find.text('Tablet'));
    await tester.pumpAndSettle();
    expect(repo.dosageForms.last, 'TABLET');
    expect(isSelected(tester, 'Tablet'), isTrue);
    expect(isSelected(tester, 'All'), isFalse);
  });

  testWidgets('tapping the selected chip goes back to All', (tester) async {
    final repo = await pumpSearch(tester);
    await tester.tap(find.text('Tablet'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Tablet'));
    await tester.pumpAndSettle();
    expect(repo.dosageForms, [null, 'TABLET', null]);
    expect(isSelected(tester, 'All'), isTrue);
  });

  testWidgets('only one chip is selected at a time', (tester) async {
    final repo = await pumpSearch(tester);
    await tester.tap(find.text('Tablet'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Syrup'));
    await tester.pumpAndSettle();
    expect(repo.dosageForms.last, 'SYRUP');
    expect(isSelected(tester, 'Syrup'), isTrue);
    expect(isSelected(tester, 'Tablet'), isFalse);

    await tester.tap(find.text('All'));
    await tester.pumpAndSettle();
    expect(repo.dosageForms.last, isNull);
  });

  Color chipColor(WidgetTester tester, String label) {
    final box = tester.widget<AnimatedContainer>(
      find.descendant(of: find.widgetWithText(DosageFormChip, label), matching: find.byType(AnimatedContainer)),
    );
    return (box.decoration! as ShapeDecoration).color!;
  }

  testWidgets('a chip fades to the selected color over 200ms', (tester) async {
    await pumpSearch(tester);
    final primary = Theme.of(tester.element(find.text('Tablet'))).colorScheme.primary;
    final before = tester.renderObject<RenderDecoratedBox>(
      find.descendant(of: find.widgetWithText(DosageFormChip, 'Tablet'), matching: find.byType(DecoratedBox)).first,
    );
    Color painted() => (before.decoration as ShapeDecoration).color!;
    final unselected = painted();

    await tester.tap(find.text('Tablet'));
    await tester.pump();
    expect(chipColor(tester, 'Tablet'), primary, reason: 'the target color');
    await tester.pump(const Duration(milliseconds: 100));
    expect(painted(), isNot(unselected), reason: 'moving at 100ms');
    expect(painted(), isNot(primary), reason: 'not there yet at 100ms');
    await tester.pump(const Duration(milliseconds: 120));
    expect(painted(), primary, reason: 'done by 200ms');
    await tester.pumpAndSettle();
  });

  testWidgets('tapping a chip gives a selection click', (tester) async {
    final calls = <MethodCall>[];
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, (call) async {
      calls.add(call);
      return null;
    });
    addTearDown(() => tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, null));
    await pumpSearch(tester);
    await tester.tap(find.text('Tablet'));
    await tester.pumpAndSettle();
    expect(
      calls.where((c) => c.method == 'HapticFeedback.vibrate').map((c) => c.arguments),
      ['HapticFeedbackType.selectionClick'],
    );
  });

  testWidgets('each chip has a 48dp tap target and reads as a selectable button', (tester) async {
    final semantics = tester.ensureSemantics();
    await pumpSearch(tester);
    expect(tester.getSize(find.widgetWithText(DosageFormChip, 'Tablet')).height, 48);
    // Tapping the padding above the pill still selects it.
    final rect = tester.getRect(find.widgetWithText(DosageFormChip, 'Tablet'));
    await tester.tapAt(Offset(rect.center.dx, rect.top + 2));
    await tester.pumpAndSettle();
    expect(isSelected(tester, 'Tablet'), isTrue);
    expect(
      tester.getSemantics(find.widgetWithText(DosageFormChip, 'Tablet')),
      matchesSemantics(label: 'Filter by Tablet', isButton: true, hasSelectedState: true, isSelected: true, hasTapAction: true),
    );
    semantics.dispose();
  });

  testWidgets('at 2x text the chips grow instead of clipping their labels', (tester) async {
    tester.platformDispatcher.textScaleFactorTestValue = 2;
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    await pumpSearch(tester);
    final chip = tester.getRect(find.widgetWithText(DosageFormChip, 'Tablet'));
    final label = tester.getRect(find.text('Tablet'));
    expect(chip.height, greaterThan(48));
    expect(chip.top <= label.top && label.bottom <= chip.bottom, isTrue, reason: 'label $label inside chip $chip');
  });
}
