import 'package:dawabase/core/dio_client.dart';
import 'package:dawabase/features/generics/models/generic.dart';
import 'package:dawabase/features/generics/providers/generics_providers.dart';
import 'package:dawabase/features/generics/screens/generic_detail_screen.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fake_browse_repositories.dart';

Future<void> pumpDetail(WidgetTester tester, FakeGenericsRepository repo) async {
  await tester.pumpWidget(
    ProviderScope(
      overrides: [genericsRepositoryProvider.overrideWithValue(repo)],
      child: const MaterialApp(home: GenericDetailScreen(id: 3)),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('shows the generic and every brand with its strength', (tester) async {
    await pumpDetail(
      tester,
      FakeGenericsRepository(
        onGetById: (id) async => GenericDetail(
          id: id,
          name: 'Paracetamol',
          description: 'Analgesic and antipyretic',
          medicines: [
            fakeSummary(id: 17, name: 'Panadol', verified: true),
            fakeSummary(id: 18, name: 'Calpol', strength: '120 mg/5 ml', dosageForm: 'SYRUP'),
          ],
        ),
      ),
    );
    expect(find.text('Paracetamol'), findsOneWidget); // the header; the app bar has no title
    expect(find.text('Analgesic and antipyretic'), findsOneWidget);
    expect(find.text('Panadol'), findsOneWidget);
    expect(find.text('Calpol'), findsOneWidget);
    expect(find.text('500 mg · Tablet'), findsOneWidget);
    expect(find.text('120 mg/5 ml · Syrup'), findsOneWidget);
    expect(find.text('Verified'), findsOneWidget);
  });

  testWidgets('shows the empty message when no medicine has the generic', (tester) async {
    await pumpDetail(
      tester,
      FakeGenericsRepository(
        onGetById: (id) async => GenericDetail(id: id, name: 'Alprazolam', medicines: const []),
      ),
    );
    expect(find.text('No medicines with this generic yet.'), findsOneWidget);
  });

  testWidgets('shows the error and retries', (tester) async {
    var fail = true;
    final repo = FakeGenericsRepository(
      onGetById: (id) async {
        if (fail) {
          throw const ApiException(code: 'NETWORK', message: 'Could not reach the server.');
        }
        return GenericDetail(id: id, name: 'Paracetamol', medicines: [fakeSummary()]);
      },
    );
    await pumpDetail(tester, repo);
    // NETWORK errors get a friendly title and message, whatever the API sent.
    expect(find.text("Can't connect"), findsOneWidget);
    expect(find.text("Couldn't reach the server. Check your connection."), findsOneWidget);
    expect(find.text('Retry'), findsOneWidget);

    fail = false;
    await tester.tap(find.text('Retry'));
    await tester.pumpAndSettle();
    expect(repo.getByIdCalls, 2);
    expect(find.text('Panadol'), findsOneWidget);
  });
}
