import 'package:dawabase/core/dio_client.dart';
import 'package:dawabase/features/medicines/providers/medicines_providers.dart';
import 'package:dawabase/features/medicines/screens/medicine_search_screen.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fake_medicines_repository.dart';

Future<void> pumpSearch(WidgetTester tester, FakeMedicinesRepository repo) async {
  await tester.pumpWidget(
    ProviderScope(
      overrides: [medicinesRepositoryProvider.overrideWithValue(repo)],
      child: const MaterialApp(home: MedicineSearchScreen()),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('shows the empty state when nothing matches', (tester) async {
    await pumpSearch(tester, FakeMedicinesRepository(onSearch: () async => pageOf([])));
    expect(find.text('No medicines found'), findsOneWidget);
    expect(find.text('Try a different name, generic or dosage form.'), findsOneWidget);
  });

  testWidgets('lists every result', (tester) async {
    await pumpSearch(
      tester,
      FakeMedicinesRepository(
        onSearch: () async => pageOf([
          fakeMedicine(id: 1, name: 'Panadol'),
          fakeMedicine(id: 2, name: 'Nebix', strength: '5 mg', verified: true),
        ]),
      ),
    );
    expect(find.text('Panadol'), findsOneWidget);
    expect(find.text('Nebix'), findsOneWidget);
    expect(find.text('5 mg · Tablet'), findsOneWidget);
    expect(find.text('✓ Verified'), findsOneWidget);
    expect(find.text('Showing 2 of 2 results'), findsOneWidget);
  });

  testWidgets('shows "Showing N of total" when there are more results', (tester) async {
    await pumpSearch(
      tester,
      FakeMedicinesRepository(onSearch: () async => pageOf([fakeMedicine()], total: 49)),
    );
    expect(find.text('Showing 1 of 49 results'), findsOneWidget);
  });

  testWidgets('shows the error and retries', (tester) async {
    final repo = FakeMedicinesRepository(
      onSearch: () async => throw const ApiException(
        code: 'NETWORK',
        message: 'Could not reach the server. Check your connection.',
      ),
    );
    await pumpSearch(tester, repo);
    expect(find.text("Couldn't reach the server. Check your connection."), findsOneWidget);
    expect(find.text('Retry'), findsOneWidget);

    repo.onSearch = () async => pageOf([fakeMedicine(name: 'Panadol')]);
    await tester.tap(find.text('Retry'));
    await tester.pumpAndSettle();
    expect(find.text('Panadol'), findsOneWidget);
    expect(repo.searchCalls, 2);
  });
}
