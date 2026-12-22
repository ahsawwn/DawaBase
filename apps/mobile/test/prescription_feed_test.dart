import 'package:dawabase/core/dio_client.dart';
import 'package:dawabase/features/medicines/screens/medicine_search_screen.dart' show DosageFormChip;
import 'package:dawabase/features/medicines/widgets/medicine_list_tile.dart' show VerifiedBadge;
import 'package:dawabase/features/prescriptions/models/prescription_status.dart';
import 'package:dawabase/features/prescriptions/providers/prescriptions_providers.dart';
import 'package:dawabase/features/prescriptions/screens/prescriptions_feed_screen.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fake_prescriptions_repository.dart';

Future<void> pumpFeed(WidgetTester tester, FakePrescriptionsRepository repo) async {
  tester.view.physicalSize = const Size(1080, 2400);
  tester.view.devicePixelRatio = 2.5;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    ProviderScope(
      overrides: [prescriptionsRepositoryProvider.overrideWithValue(repo)],
      child: const MaterialApp(home: PrescriptionsFeedScreen()),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('shows the empty state, with the disclaimer and an upload button', (tester) async {
    await pumpFeed(tester, FakePrescriptionsRepository(onList: (_) async => feedOf(const [])));
    expect(find.text('No prescriptions yet'), findsOneWidget);
    expect(find.text('Upload the first one'), findsOneWidget);
    expect(find.text(fakeDisclaimer), findsOneWidget);
    expect(find.text('Upload'), findsOneWidget);
  });

  testWidgets('renders every prescription with its reading state', (tester) async {
    await pumpFeed(
      tester,
      FakePrescriptionsRepository(
        onList: (_) async => feedOf([
          fakePrescription(id: 2, transcriptionCount: 2, hasVerifiedReading: true),
          fakePrescription(id: 1, city: 'Lahore'),
        ]),
      ),
    );
    expect(find.text('Prescription #2'), findsOneWidget);
    expect(find.text('Prescription #1'), findsOneWidget);
    expect(find.text('2 readings \u00B7 Verified by the community'), findsOneWidget);
    expect(find.text('Karachi \u00B7 3h ago'), findsOneWidget);
    expect(find.text('Lahore \u00B7 3h ago'), findsOneWidget);
    // The Verified badge on the card, plus the Verified filter chip.
    expect(find.text('Verified'), findsNWidgets(2));
    expect(find.byType(VerifiedBadge), findsOneWidget);
    // The chip and the unread card both say it.
    expect(find.text('Needs reading'), findsNWidgets(2));
    expect(find.bySemanticsLabel(RegExp(r'^Prescription 2, Karachi, 3h ago, 2 readings, verified by the community$')),
        findsOneWidget);
  });

  testWidgets('shows the error and retries', (tester) async {
    var fail = true;
    final repo = FakePrescriptionsRepository(
      onList: (_) async {
        if (fail) throw const ApiException(code: 'NETWORK', message: 'Could not reach the server.');
        return feedOf([fakePrescription(id: 7)]);
      },
    );
    await pumpFeed(tester, repo);
    expect(find.text("Can't connect"), findsOneWidget);

    fail = false;
    await tester.tap(find.text('Retry'));
    await tester.pumpAndSettle();
    expect(repo.listCalls, 2);
    expect(find.text('Prescription #7'), findsOneWidget);
  });

  testWidgets('the filter chips ask for the matching status', (tester) async {
    final repo = FakePrescriptionsRepository(onList: (_) async => feedOf(const []));
    await pumpFeed(tester, repo);
    await tester.tap(find.widgetWithText(DosageFormChip, 'Needs reading'));
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(DosageFormChip, 'Verified'));
    await tester.pumpAndSettle();
    expect(repo.listStatuses, [null, PrescriptionStatus.pending, PrescriptionStatus.verified]);
    expect(find.text('No verified readings yet'), findsOneWidget);
  });
}
