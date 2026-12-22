import 'package:dawabase/core/dio_client.dart';
import 'package:dawabase/features/manufacturers/models/manufacturer.dart';
import 'package:dawabase/features/manufacturers/providers/manufacturers_providers.dart';
import 'package:dawabase/features/manufacturers/screens/manufacturer_detail_screen.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fake_browse_repositories.dart';

Future<void> pumpDetail(WidgetTester tester, FakeManufacturersRepository repo) async {
  await tester.pumpWidget(
    ProviderScope(
      overrides: [manufacturersRepositoryProvider.overrideWithValue(repo)],
      child: const MaterialApp(home: ManufacturerDetailScreen(id: 4)),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('shows the manufacturer, its country and every product', (tester) async {
    await pumpDetail(
      tester,
      FakeManufacturersRepository(
        onGetById: (id) async => ManufacturerDetail(
          id: id,
          name: 'Highnoon Laboratories',
          country: 'Pakistan',
          medicines: [
            fakeSummary(id: 1, name: 'Axesom', strength: '20 mg', dosageForm: 'CAPSULE'),
            fakeSummary(id: 3, name: 'Dlexet', strength: '20 mg', dosageForm: 'TABLET'),
          ],
        ),
      ),
    );
    expect(find.text('Highnoon Laboratories'), findsOneWidget); // the header; the app bar has no title
    expect(find.text('Pakistan'), findsOneWidget);
    expect(find.text('PRODUCTS (2)'), findsOneWidget);
    expect(find.text('Axesom'), findsOneWidget);
    expect(find.text('20 mg · Capsule'), findsOneWidget);
    expect(find.text('Dlexet'), findsOneWidget);
    expect(find.text('20 mg · Tablet'), findsOneWidget);
  });

  testWidgets('shows the empty message when the manufacturer has no products', (tester) async {
    await pumpDetail(
      tester,
      FakeManufacturersRepository(
        onGetById: (id) async => ManufacturerDetail(id: id, name: 'Abbott Laboratories', medicines: const []),
      ),
    );
    expect(find.text('No products from this manufacturer yet.'), findsOneWidget);
  });

  testWidgets('shows the error and retries', (tester) async {
    var fail = true;
    final repo = FakeManufacturersRepository(
      onGetById: (id) async {
        if (fail) {
          throw const ApiException(code: 'NOT_FOUND', message: 'Manufacturer with id 4 not found', status: 404);
        }
        return ManufacturerDetail(id: id, name: 'Abbott Laboratories', medicines: [fakeSummary()]);
      },
    );
    await pumpDetail(tester, repo);
    expect(find.text('Manufacturer with id 4 not found'), findsOneWidget);

    fail = false;
    await tester.tap(find.text('Retry'));
    await tester.pumpAndSettle();
    expect(repo.getByIdCalls, 2);
    expect(find.text('Panadol'), findsOneWidget);
  });
}
