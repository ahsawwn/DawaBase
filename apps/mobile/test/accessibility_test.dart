import 'package:dawabase/core/router.dart';
import 'package:dawabase/features/categories/models/category.dart';
import 'package:dawabase/features/categories/providers/categories_providers.dart';
import 'package:dawabase/features/generics/models/generic.dart';
import 'package:dawabase/features/generics/providers/generics_providers.dart';
import 'package:dawabase/features/manufacturers/models/manufacturer.dart';
import 'package:dawabase/features/manufacturers/providers/manufacturers_providers.dart';
import 'package:dawabase/features/medicines/providers/medicines_providers.dart';
import 'package:dawabase/features/medicines/screens/medicine_search_screen.dart';
import 'package:dawabase/features/medicines/widgets/medicine_list_tile.dart';
import 'package:dawabase/features/prescriptions/models/prescription_comment.dart';
import 'package:dawabase/features/prescriptions/providers/prescriptions_providers.dart';
import 'package:dawabase/main.dart';
import 'package:dawabase/shared/widgets/nav_card.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'medicine_detail_test.dart' show fullMedicine;
import 'support/fake_browse_repositories.dart';
import 'support/fake_medicines_repository.dart';
import 'support/fake_prescriptions_repository.dart';

/// Every screen of the app, by route.
const _screens = [
  '/',
  '/medicine/306',
  '/browse',
  '/generics',
  '/generics/3',
  '/categories/1',
  '/manufacturers/4',
  '/prescriptions',
  '/prescriptions/1',
  '/prescriptions/upload',
  '/prescriptions/1/transcribe',
];

final _verifiedReading = fakeReading(
  id: 1,
  verifiedAt: DateTime.utc(2026, 12, 22, 12),
  medicines: [fakeSummary(id: 17, name: 'Panadol', verified: true)],
);
final _otherReading = fakeReading(id: 2, text: 'Tab Panadol 500mg twice daily', voteCount: 3, myVote: 1);

Future<void> _pumpAt(WidgetTester tester, String location) async {
  await tester.pumpWidget(
    ProviderScope(
      overrides: [
        medicinesRepositoryProvider.overrideWithValue(
          FakeMedicinesRepository(
            onSearch: () async => pageOf([
              fakeMedicine(id: 1, name: 'Panadol', verified: true),
              fakeMedicine(id: 2, name: 'Calpol', strength: '120 mg/5 ml', dosageForm: 'SYRUP'),
            ], total: 29),
            onGetById: (id) async => fullMedicine,
          ),
        ),
        genericsRepositoryProvider.overrideWithValue(
          FakeGenericsRepository(
            onList: () async => const [
              Generic(id: 3, name: 'Paracetamol', description: 'Analgesic and antipyretic'),
              Generic(id: 5, name: 'Ibuprofen', description: 'NSAID'),
            ],
            onGetById: (id) async => GenericDetail(
              id: id,
              name: 'Paracetamol',
              description: 'Analgesic and antipyretic',
              medicines: [
                fakeSummary(id: 17, name: 'Panadol', verified: true),
                fakeSummary(id: 18, name: 'Calpol'),
              ],
            ),
          ),
        ),
        prescriptionsRepositoryProvider.overrideWithValue(
          FakePrescriptionsRepository(
            onList: (_) async => feedOf([
              fakePrescription(id: 2, transcriptionCount: 2, hasVerifiedReading: true),
              fakePrescription(id: 1),
            ]),
            onDetail: (id) async => fakeDetail(
              id: id,
              verified: _verifiedReading,
              transcriptions: [_verifiedReading, _otherReading],
              commentsCount: 1,
              isMine: true,
            ),
            onTranscriptions: (_) async => [_verifiedReading, _otherReading],
            onComments: (_) async => [
              PrescriptionComment(id: 1, text: 'Looks like 5 days', isMine: false, createdAt: DateTime.now()),
            ],
          ),
        ),
        categoriesRepositoryProvider.overrideWithValue(
          FakeCategoriesRepository(
            onList: () async => const [Category(id: 1, name: 'Analgesic', description: 'Pain relief')],
            onGetById: (id) async => CategoryDetail(id: id, name: 'Analgesic', medicines: const []),
          ),
        ),
        manufacturersRepositoryProvider.overrideWithValue(
          FakeManufacturersRepository(
            onList: () async => const [Manufacturer(id: 4, name: 'Abbott Laboratories', country: 'Pakistan')],
            onGetById: (id) async => ManufacturerDetail(
              id: id,
              name: 'Abbott Laboratories',
              country: 'Pakistan',
              medicines: [fakeSummary()],
            ),
          ),
        ),
      ],
      child: const DawaBaseApp(),
    ),
  );
  await tester.pumpAndSettle();
  if (location != '/') {
    ProviderScope.containerOf(tester.element(find.byType(DawaBaseApp))).read(routerProvider).go(location);
    await tester.pumpAndSettle();
  }
}

void main() {
  for (final brightness in Brightness.values) {
    for (final location in _screens) {
      testWidgets('$location (${brightness.name}) meets the tap target, label and contrast guidelines', (tester) async {
        tester.platformDispatcher.platformBrightnessTestValue = brightness;
        addTearDown(tester.platformDispatcher.clearPlatformBrightnessTestValue);
        // Tall enough that every screen fits: the guidelines only check
        // what is on screen.
        tester.view.physicalSize = const Size(400, 1600) * 2;
        tester.view.devicePixelRatio = 2;
        addTearDown(tester.view.reset);
        final semantics = tester.ensureSemantics();
        await _pumpAt(tester, location);
        await expectLater(tester, meetsGuideline(androidTapTargetGuideline));
        await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
        await expectLater(tester, meetsGuideline(textContrastGuideline));
        semantics.dispose();
      });
    }
  }

  for (final location in _screens) {
    testWidgets('$location lays out at 2x text size without overflow', (tester) async {
      // A small phone, the hardest case.
      tester.view.physicalSize = const Size(360, 640) * 3;
      tester.view.devicePixelRatio = 3;
      addTearDown(tester.view.reset);
      tester.platformDispatcher.textScaleFactorTestValue = 2;
      addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
      await _pumpAt(tester, location);
      expect(MediaQuery.textScalerOf(tester.element(find.byType(Scaffold).last)).scale(10), 20);
      // A RenderFlex overflow is reported as an exception.
      expect(tester.takeException(), isNull);
    });
  }

  group('screen reader labels', () {
    testWidgets('a medicine card reads its name, strength, form, maker and status', (tester) async {
      final semantics = tester.ensureSemantics();
      await _pumpAt(tester, '/');
      expect(
        tester.getSemantics(find.byKey(const Key('medicine-tile-1'))),
        matchesSemantics(
          label: 'Medicine Panadol, 500 mg Tablet, made by GSK Pakistan, verified',
          isButton: true,
          hasTapAction: true,
        ),
      );
      expect(
        tester.getSemantics(find.byKey(const Key('medicine-tile-2'))),
        matchesSemantics(
          label: 'Medicine Calpol, 120 mg/5 ml Syrup, made by GSK Pakistan',
          isButton: true,
          hasTapAction: true,
        ),
      );
      semantics.dispose();
    });

    testWidgets('a medicine card under a generic has no maker', (tester) async {
      final semantics = tester.ensureSemantics();
      await _pumpAt(tester, '/generics/3');
      expect(
        tester.getSemantics(find.byKey(const Key('medicine-tile-17'))),
        matchesSemantics(label: 'Medicine Panadol, 500 mg Tablet, verified', isButton: true, hasTapAction: true),
      );
      semantics.dispose();
    });

    testWidgets('the verified badge reads "Verified"', (tester) async {
      final semantics = tester.ensureSemantics();
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(body: Center(child: VerifiedBadge())),
        ),
      );
      expect(tester.getSemantics(find.byType(VerifiedBadge)), matchesSemantics(label: 'Verified'));
      semantics.dispose();
    });

    testWidgets('filter chips read "Filter by <form>" with a selected state', (tester) async {
      final semantics = tester.ensureSemantics();
      await _pumpAt(tester, '/');
      expect(
        tester.getSemantics(find.widgetWithText(DosageFormChip, 'Tablet')),
        matchesSemantics(label: 'Filter by Tablet', isButton: true, hasSelectedState: true, hasTapAction: true),
      );
      expect(
        tester.getSemantics(find.widgetWithText(DosageFormChip, 'All')),
        matchesSemantics(
          label: 'Show all dosage forms',
          isButton: true,
          hasSelectedState: true,
          isSelected: true,
          hasTapAction: true,
        ),
      );
      semantics.dispose();
    });

    testWidgets('browse cards, detail rows and links say what they open', (tester) async {
      tester.view.physicalSize = const Size(400, 1600) * 2;
      tester.view.devicePixelRatio = 2;
      addTearDown(tester.view.reset);
      final semantics = tester.ensureSemantics();
      await _pumpAt(tester, '/browse');
      expect(
        tester.getSemantics(find.widgetWithText(NavCard, 'Generics')),
        matchesSemantics(label: 'Generics, All generic compounds', isButton: true, hasTapAction: true),
      );

      await _pumpAt(tester, '/medicine/306');
      expect(
        tester.getSemantics(find.text('Esomeprazole')),
        matchesSemantics(label: 'Generic: Esomeprazole', hint: 'Opens the generic', isButton: true, hasTapAction: true),
      );
      expect(
        tester.getSemantics(find.text('https://highnoon-labs.com/')),
        matchesSemantics(label: 'https://highnoon-labs.com/', isLink: true, hasTapAction: true),
      );
      semantics.dispose();
    });
  });
}
