import 'dart:async';

import 'package:dawabase/features/medicines/models/medicine.dart';
import 'package:dawabase/features/medicines/models/paginated_medicines.dart';
import 'package:dawabase/features/medicines/providers/medicines_providers.dart';
import 'package:dawabase/features/medicines/repository/medicines_repository.dart';
import 'package:dawabase/features/medicines/widgets/medicine_name_hero.dart';
import 'package:dawabase/main.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

const _medicine = Medicine(
  id: 7,
  name: 'Nebix',
  generic: GenericRef(id: 1, name: 'Nebivolol'),
  manufacturer: ManufacturerRef(id: 1, name: 'Highnoon Laboratories'),
  dosageForm: 'TABLET',
  strength: '5 mg',
  isActive: true,
);

/// Search answers at once; the detail record waits on [detail], so the
/// detail screen is still loading while the route transition runs, as it
/// is against the real API.
class _SlowDetailRepository extends MedicinesRepository {
  _SlowDetailRepository() : super(Dio());

  final detail = Completer<Medicine>();

  @override
  Future<PaginatedMedicines> search({
    String? q,
    int? genericId,
    int? manufacturerId,
    int? categoryId,
    String? dosageForm,
    int limit = 20,
    int offset = 0,
  }) async =>
      const PaginatedMedicines(items: [_medicine], total: 1, limit: 20, offset: 0, hasMore: false);

  @override
  Future<Medicine> getById(int id) => detail.future;
}

Future<_SlowDetailRepository> _pumpApp(WidgetTester tester) async {
  final repo = _SlowDetailRepository();
  await tester.pumpWidget(
    ProviderScope(
      overrides: [medicinesRepositoryProvider.overrideWithValue(repo)],
      child: const DawaBaseApp(),
    ),
  );
  await tester.pumpAndSettle();
  return repo;
}

/// Taps the card and steps through the transition, returning every font
/// size the name 'Nebix' was drawn at along the way.
Future<Set<double>> _sizesDuringOpen(WidgetTester tester) async {
  await tester.tap(find.text('Nebix'));
  final sizes = <double>{};
  for (var i = 0; i < 60; i++) {
    await tester.pump(const Duration(milliseconds: 16));
    for (final text in tester.widgetList<Text>(find.text('Nebix'))) {
      final size = text.style?.fontSize;
      if (size != null) sizes.add(size);
    }
  }
  // The skeleton shimmers until the record arrives, so the screen never
  // settles; a fixed pump is enough to finish the transition.
  await tester.pump(const Duration(seconds: 1));
  return sizes;
}

void main() {
  test('the hero tag is medicine-hero-<id>', () {
    expect(MedicineNameHero.tagFor(7), 'medicine-hero-7');
  });

  testWidgets('the card and the detail header share one hero tag', (tester) async {
    final repo = await _pumpApp(tester);
    final cardHero = tester.widget<Hero>(
      find.descendant(of: find.byKey(const Key('medicine-tile-7')), matching: find.byType(Hero)),
    );
    expect(cardHero.tag, 'medicine-hero-7');

    await tester.tap(find.text('Nebix'));
    await tester.pump();
    await tester.pump(const Duration(seconds: 1));
    // Still loading: the header comes from the card, over the skeleton.
    final skeleton = find.byKey(const Key('detail-skeleton'));
    expect(skeleton, findsOneWidget);
    final headerHero = tester.widget<Hero>(find.descendant(of: skeleton, matching: find.byType(Hero)));
    expect(headerHero.tag, 'medicine-hero-7');
    expect(find.descendant(of: skeleton, matching: find.text('5 mg')), findsOneWidget);

    repo.detail.complete(_medicine);
    await tester.pumpAndSettle();
    expect(skeleton, findsNothing);
    expect(find.text('GENERIC'), findsOneWidget);
    expect(tester.widget<Hero>(find.byType(Hero)).tag, 'medicine-hero-7');

    // Back again: the name flies home to the card.
    await tester.pageBack();
    await tester.pumpAndSettle();
    expect(find.byKey(const Key('medicine-tile-7')), findsOneWidget);
    expect(find.text('Nebix'), findsOneWidget);
  });

  testWidgets('the name grows from the card size to the header size in flight', (tester) async {
    final repo = await _pumpApp(tester);
    final sizes = await _sizesDuringOpen(tester);
    // The card (18) is hidden once the flight starts; the shuttle passes
    // through sizes between it and the header (28), where it lands.
    expect(sizes, contains(28));
    expect(sizes.where((s) => s > 18 && s < 28), isNotEmpty, reason: 'sizes seen: $sizes');
    repo.detail.complete(_medicine);
  });

  testWidgets('with reduce motion on, the name does not fly', (tester) async {
    tester.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(
      disableAnimations: true,
    );
    addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
    final repo = await _pumpApp(tester);
    final sizes = await _sizesDuringOpen(tester);
    expect(sizes.where((s) => s > 18 && s < 28), isEmpty, reason: 'sizes seen: $sizes');
    expect(tester.widget<HeroMode>(find.byType(HeroMode).last).enabled, isFalse);
    repo.detail.complete(_medicine);
  });
}
