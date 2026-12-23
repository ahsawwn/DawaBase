import 'package:dawabase/core/dio_client.dart';
import 'package:dawabase/features/medicines/models/medicine.dart';
import 'package:dawabase/features/medicines/providers/medicines_providers.dart';
import 'package:dawabase/features/medicines/screens/medicine_detail_screen.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fake_medicines_repository.dart';

const fullMedicine = Medicine(
  id: 306,
  name: 'Axesom',
  generic: GenericRef(id: 12, name: 'Esomeprazole'),
  manufacturer: ManufacturerRef(id: 7, name: 'Highnoon Laboratories', country: 'Pakistan'),
  category: CategoryRef(id: 3, name: 'Gastrointestinal'),
  dosageForm: 'CAPSULE',
  strength: '20 mg',
  packSize: '14 capsules',
  pricePkr: '245.5',
  isActive: true,
  source: MedicineSourceRef(
    id: 5,
    code: 'manufacturer-highnoon',
    name: 'Highnoon Laboratories',
    homepageUrl: 'https://highnoon-labs.com/',
  ),
  sourceUrl: 'https://highnoon-labs.com/hi_products/axesom/',
  verified: true,
  verifiedAt: '2026-12-22T12:00:00.000Z',
  verifiedBy: 'ahsan',
);

Future<void> pumpDetail(WidgetTester tester, FakeMedicinesRepository repo) async {
  await tester.pumpWidget(
    ProviderScope(
      overrides: [medicinesRepositoryProvider.overrideWithValue(repo)],
      child: const MaterialApp(home: MedicineDetailScreen(id: 306)),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('shows every field of a verified medicine', (tester) async {
    await pumpDetail(tester, FakeMedicinesRepository(onGetById: (_) async => fullMedicine));

    expect(find.text('Axesom'), findsWidgets); // app bar and headline
    expect(find.text('20 mg'), findsOneWidget);
    expect(find.text('Capsule'), findsOneWidget);
    expect(find.text('Esomeprazole'), findsOneWidget);
    expect(find.text('Highnoon Laboratories'), findsWidgets); // manufacturer and source
    expect(find.text('Gastrointestinal'), findsOneWidget);
    expect(find.text('14 capsules'), findsOneWidget);
    expect(find.text('Rs. 245.50'), findsOneWidget);
    expect(find.text('Verified by ahsan on 2026-12-22'), findsOneWidget);

    // The provenance card and footer start below the fold; ListView builds them on scroll.
    await tester.scrollUntilVisible(find.text('https://highnoon-labs.com/hi_products/axesom/'), 200);
    expect(find.text('https://highnoon-labs.com/'), findsOneWidget);
    const footer = 'Data from Highnoon Laboratories · github.com/ahsawwn/DawaBase';
    await tester.scrollUntilVisible(find.text(footer), 200);
    expect(find.text(footer), findsOneWidget);
  });

  testWidgets('shows a freshness badge under Last synced', (tester) async {
    final recent = DateTime.now().toUtc().subtract(const Duration(days: 2)).toIso8601String();
    await pumpDetail(
      tester,
      FakeMedicinesRepository(onGetById: (_) async => fullMedicine.copyWith(lastSyncedAt: recent)),
    );
    await tester.scrollUntilVisible(find.text('Synced 2 days ago'), 200);
    expect(find.text('Synced 2 days ago'), findsOneWidget);
  });

  testWidgets('warns when the data is older than 30 days', (tester) async {
    final old = DateTime.now().toUtc().subtract(const Duration(days: 40)).toIso8601String();
    await pumpDetail(
      tester,
      FakeMedicinesRepository(onGetById: (_) async => fullMedicine.copyWith(lastSyncedAt: old)),
    );
    const warning = 'Data may be stale (last synced 40 days ago)';
    await tester.scrollUntilVisible(find.text(warning), 200);
    expect(find.text(warning), findsOneWidget);
  });

  testWidgets('shows no verified chip for an unverified medicine', (tester) async {
    await pumpDetail(
      tester,
      FakeMedicinesRepository(onGetById: (_) async => fullMedicine.copyWith(verified: false)),
    );
    expect(find.text('Axesom'), findsWidgets);
    expect(find.textContaining('Verified by'), findsNothing);
    expect(
      find.text('Not yet verified by a curator. Check the source before relying on it.'),
      findsOneWidget,
    );
  });

  testWidgets('shows the error view when loading fails', (tester) async {
    await pumpDetail(
      tester,
      FakeMedicinesRepository(
        onGetById: (_) async =>
            throw const ApiException(code: 'NOT_FOUND', message: 'Medicine 306 not found', status: 404),
      ),
    );
    expect(find.text('Medicine 306 not found'), findsOneWidget);
    expect(find.text('Retry'), findsOneWidget);
  });
}
