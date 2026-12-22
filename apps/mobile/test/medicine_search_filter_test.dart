import 'package:dawabase/features/medicines/providers/medicines_providers.dart';
import 'package:dawabase/features/medicines/screens/medicine_search_screen.dart';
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
    tester.widget<FilterChip>(find.widgetWithText(FilterChip, label)).selected;

void main() {
  testWidgets('shows the dosage form chips with All selected', (tester) async {
    await pumpSearch(tester);
    for (final label in ['All', 'Tablet', 'Capsule', 'Syrup']) {
      expect(find.widgetWithText(FilterChip, label), findsOneWidget);
    }
    expect(isSelected(tester, 'All'), isTrue);
    expect(isSelected(tester, 'Tablet'), isFalse);
  });

  testWidgets('every chip can be scrolled into view', (tester) async {
    await pumpSearch(tester);
    for (final label in ['Injection', 'Inhaler', 'Cream', 'Drops', 'Sachet', 'Suspension', 'Other']) {
      await tester.dragUntilVisible(
        find.widgetWithText(FilterChip, label),
        find.byType(ListView).first,
        const Offset(-100, 0),
      );
      expect(find.widgetWithText(FilterChip, label), findsOneWidget);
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
}
