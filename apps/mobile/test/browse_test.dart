import 'package:dawabase/features/categories/models/category.dart';
import 'package:dawabase/features/categories/providers/categories_providers.dart';
import 'package:dawabase/features/generics/models/generic.dart';
import 'package:dawabase/features/generics/providers/generics_providers.dart';
import 'package:dawabase/features/manufacturers/models/manufacturer.dart';
import 'package:dawabase/features/manufacturers/providers/manufacturers_providers.dart';
import 'package:dawabase/features/medicines/providers/medicines_providers.dart';
import 'package:dawabase/main.dart';
import 'package:dawabase/shared/widgets/nav_card.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fake_browse_repositories.dart';
import 'support/fake_medicines_repository.dart';

Future<void> pumpApp(WidgetTester tester) async {
  await tester.pumpWidget(
    ProviderScope(
      overrides: [
        medicinesRepositoryProvider.overrideWithValue(
          FakeMedicinesRepository(
            onSearch: () async => pageOf([]),
            onGetById: (id) async => fakeMedicine(id: id, name: 'Panadol'),
          ),
        ),
        genericsRepositoryProvider.overrideWithValue(
          FakeGenericsRepository(
            onList: () async => const [
              Generic(id: 3, name: 'Paracetamol'),
              Generic(id: 5, name: 'Ibuprofen', description: 'NSAID'),
            ],
            onGetById: (id) async => GenericDetail(
              id: id,
              name: 'Paracetamol',
              medicines: [
                fakeSummary(id: 17, name: 'Panadol'),
                fakeSummary(id: 18, name: 'Calpol', strength: '120 mg/5 ml', dosageForm: 'SYRUP'),
              ],
            ),
          ),
        ),
        categoriesRepositoryProvider.overrideWithValue(
          FakeCategoriesRepository(
            onList: () async => const [Category(id: 1, name: 'Analgesic', description: 'Pain relief')],
            onGetById: (id) async => CategoryDetail(id: id, name: 'Analgesic', medicines: [fakeSummary()]),
          ),
        ),
        manufacturersRepositoryProvider.overrideWithValue(
          FakeManufacturersRepository(
            onList: () async => const [Manufacturer(id: 4, name: 'Abbott Laboratories', country: 'Pakistan')],
            onGetById: (id) async =>
                ManufacturerDetail(id: id, name: 'Abbott Laboratories', medicines: [fakeSummary()]),
          ),
        ),
      ],
      child: const DawaBaseApp(),
    ),
  );
  await tester.pumpAndSettle();
}

Future<void> openBrowse(WidgetTester tester) async {
  await tester.tap(find.text('Browse'));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('the app opens on Search with a bottom navigation bar', (tester) async {
    await pumpApp(tester);
    expect(find.byType(NavigationBar), findsOneWidget);
    expect(find.text('Search Pakistani medicines'), findsOneWidget);
  });

  testWidgets('the Browse tab shows the three entry points', (tester) async {
    await pumpApp(tester);
    await openBrowse(tester);
    expect(find.widgetWithText(NavCard, 'Generics'), findsOneWidget);
    expect(find.widgetWithText(NavCard, 'Categories'), findsOneWidget);
    expect(find.widgetWithText(NavCard, 'Manufacturers'), findsOneWidget);
    expect(find.text('All generic compounds'), findsOneWidget);
    expect(find.text('Drug categories'), findsOneWidget);
    expect(find.text('Pharmaceutical companies'), findsOneWidget);
  });

  testWidgets('list rows are cards led by the name\'s initial', (tester) async {
    await pumpApp(tester);
    await openBrowse(tester);
    await tester.tap(find.text('Generics'));
    await tester.pumpAndSettle();
    final row = find.widgetWithText(NavCard, 'Paracetamol');
    expect(row, findsOneWidget);
    expect(find.descendant(of: row, matching: find.text('P')), findsOneWidget);
    expect(find.descendant(of: row, matching: find.byIcon(Icons.chevron_right)), findsOneWidget);
    expect(find.byType(ListTile), findsNothing);
  });

  testWidgets('Generics opens the list without the bottom bar', (tester) async {
    await pumpApp(tester);
    await openBrowse(tester);
    await tester.tap(find.text('Generics'));
    await tester.pumpAndSettle();
    expect(find.text('Paracetamol'), findsOneWidget);
    expect(find.text('Ibuprofen'), findsOneWidget);
    expect(find.text('NSAID'), findsOneWidget);
    expect(find.byType(NavigationBar), findsNothing);
  });

  testWidgets('the generic list filters by name', (tester) async {
    await pumpApp(tester);
    await openBrowse(tester);
    await tester.tap(find.text('Generics'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'IBU');
    await tester.pumpAndSettle();
    expect(find.text('Ibuprofen'), findsOneWidget);
    expect(find.text('Paracetamol'), findsNothing);

    await tester.enterText(find.byType(TextField), 'zzz');
    await tester.pumpAndSettle();
    expect(find.text('Nothing matches "zzz".'), findsOneWidget);
  });

  testWidgets('tapping a generic shows its brands, and a brand opens its detail', (tester) async {
    await pumpApp(tester);
    await openBrowse(tester);
    await tester.tap(find.text('Generics'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Paracetamol'));
    await tester.pumpAndSettle();
    expect(find.text('BRANDS CONTAINING THIS GENERIC (2)'), findsOneWidget);
    expect(find.text('500 mg · Tablet'), findsOneWidget);
    expect(find.text('120 mg/5 ml · Syrup'), findsOneWidget);

    await tester.tap(find.text('Panadol'));
    await tester.pumpAndSettle();
    expect(find.text('MANUFACTURER'), findsOneWidget); // a medicine detail info row
  });

  testWidgets('back from a detail screen returns to the Browse tab', (tester) async {
    await pumpApp(tester);
    await openBrowse(tester);
    await tester.tap(find.text('Generics'));
    await tester.pumpAndSettle();
    await tester.pageBack();
    await tester.pumpAndSettle();
    expect(find.byType(NavigationBar), findsOneWidget);
    expect(find.text('Manufacturers'), findsOneWidget);
  });

  testWidgets('Categories opens the list and a category opens its medicines', (tester) async {
    await pumpApp(tester);
    await openBrowse(tester);
    await tester.tap(find.text('Categories'));
    await tester.pumpAndSettle();
    expect(find.text('Pain relief'), findsOneWidget);
    await tester.tap(find.text('Analgesic'));
    await tester.pumpAndSettle();
    expect(find.text('MEDICINES IN THIS CATEGORY (1)'), findsOneWidget);
  });

  testWidgets('Manufacturers opens the list with countries', (tester) async {
    await pumpApp(tester);
    await openBrowse(tester);
    await tester.tap(find.text('Manufacturers'));
    await tester.pumpAndSettle();
    expect(find.text('Abbott Laboratories'), findsOneWidget);
    expect(find.text('Pakistan'), findsOneWidget);
  });
}
