import 'package:dawabase/core/router.dart';
import 'package:dawabase/features/medicines/models/medicine.dart';
import 'package:dawabase/features/medicines/models/paginated_medicines.dart';
import 'package:dawabase/features/medicines/providers/medicines_providers.dart';
import 'package:dawabase/features/medicines/repository/medicines_repository.dart';
import 'package:dawabase/features/medicines/screens/medicine_detail_screen.dart';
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

class _FakeRepository extends MedicinesRepository {
  _FakeRepository() : super(Dio());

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
  Future<Medicine> getById(int id) async => _medicine;
}

Future<ProviderContainer> _pumpApp(WidgetTester tester) async {
  final container = ProviderContainer(
    overrides: [medicinesRepositoryProvider.overrideWithValue(_FakeRepository())],
  );
  addTearDown(container.dispose);
  await tester.pumpWidget(
    UncontrolledProviderScope(container: container, child: const DawaBaseApp()),
  );
  await tester.pumpAndSettle();
  return container;
}

void main() {
  testWidgets('opens on the search screen', (tester) async {
    await _pumpApp(tester);
    expect(find.text('DawaBase'), findsOneWidget);
    expect(find.text('Search Pakistani medicines'), findsOneWidget);
    expect(find.text('Nebix'), findsOneWidget);
  });

  testWidgets('a non-numeric medicine id redirects to search', (tester) async {
    final container = await _pumpApp(tester);
    container.read(routerProvider).go('/medicine/abc');
    await tester.pumpAndSettle();
    expect(container.read(routerProvider).state.uri.path, '/');
    expect(find.text('Search Pakistani medicines'), findsOneWidget);
  });

  testWidgets('tapping a result opens its detail screen', (tester) async {
    final container = await _pumpApp(tester);
    await tester.tap(find.text('Nebix'));
    await tester.pumpAndSettle();
    expect(container.read(routerProvider).state.uri.path, '/medicine/7');
    expect(find.text('GENERIC'), findsOneWidget);
    expect(find.text('Nebivolol'), findsOneWidget);
  });

  testWidgets('detail screens animate in instead of appearing at once', (tester) async {
    await _pumpApp(tester);
    await tester.tap(find.text('Nebix'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 100));
    final route = ModalRoute.of(tester.element(find.byType(MedicineDetailScreen)))!;
    expect(route, isA<PageRoute<void>>());
    expect(route.animation!.value, inExclusiveRange(0, 1));
    await tester.pumpAndSettle();
    expect(route.animation!.value, 1);
  });
}
