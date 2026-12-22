import 'package:dawabase/core/dio_client.dart';
import 'package:dawabase/features/prescriptions/models/prescription_comment.dart';
import 'package:dawabase/features/prescriptions/models/prescription_detail.dart';
import 'package:dawabase/features/prescriptions/models/prescription_transcription.dart';
import 'package:dawabase/features/prescriptions/models/transcription_confidence.dart';
import 'package:dawabase/features/prescriptions/providers/prescriptions_providers.dart';
import 'package:dawabase/features/prescriptions/screens/prescription_detail_screen.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fake_browse_repositories.dart' show fakeSummary;
import 'support/fake_prescriptions_repository.dart';

Future<FakePrescriptionsRepository> pumpDetail(
  WidgetTester tester, {
  required PrescriptionDetail detail,
  List<PrescriptionTranscription>? readings,
  List<PrescriptionComment> comments = const [],
}) async {
  final repo = FakePrescriptionsRepository(
    onDetail: (_) async => detail,
    onTranscriptions: (_) async => readings ?? detail.transcriptions,
    onComments: (_) async => comments,
  );
  await pumpWith(tester, repo);
  return repo;
}

Future<void> pumpWith(WidgetTester tester, FakePrescriptionsRepository repo) async {
  tester.view.physicalSize = const Size(1080, 4000);
  tester.view.devicePixelRatio = 2.5;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    ProviderScope(
      overrides: [prescriptionsRepositoryProvider.overrideWithValue(repo)],
      child: const MaterialApp(home: PrescriptionDetailScreen(id: 1)),
    ),
  );
  await tester.pumpAndSettle();
}

final verifiedAt = DateTime.utc(2026, 12, 22, 12);

Future<void> openMenu(WidgetTester tester) async {
  await tester.tap(find.byKey(const Key('detail-menu')));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('shows the verified reading, its medicines and the disclaimer', (tester) async {
    final verified = fakeReading(id: 1, verifiedAt: verifiedAt, medicines: [fakeSummary(id: 17)]);
    final other = fakeReading(id: 2, text: 'Panadol twice a day', confidence: TranscriptionConfidence.medium);
    await pumpDetail(tester, detail: fakeDetail(verified: verified, transcriptions: [verified, other]));

    expect(find.text(fakeDisclaimer), findsOneWidget);
    expect(find.text('VERIFIED READING'), findsOneWidget);
    expect(find.text('Tab Panadol 500mg 1+0+1 x 5 days'), findsOneWidget);
    expect(find.text('Verified by the community \u00B7 2026-12-22'), findsOneWidget);
    expect(find.text('Panadol 500 mg'), findsOneWidget);
    expect(find.text('High confidence'), findsOneWidget);
    expect(find.text('OTHER READINGS (1)'), findsOneWidget);
    expect(find.text('Panadol twice a day'), findsOneWidget);
    expect(find.text('Medium confidence'), findsOneWidget);
    // The photo can't load in a test, so its placeholder says so.
    expect(find.text('Image unavailable'), findsOneWidget);
  });

  testWidgets('with no readings, invites the first one', (tester) async {
    await pumpDetail(tester, detail: fakeDetail());
    expect(find.text('No readings yet. Be the first to read this prescription.'), findsOneWidget);
    expect(find.byKey(const Key('add-first-reading')), findsOneWidget);
    expect(find.text('VERIFIED READING'), findsNothing);
    expect(find.text(fakeDisclaimer), findsOneWidget);
  });

  testWidgets('shows the error and retries', (tester) async {
    var fail = true;
    final repo = FakePrescriptionsRepository(
      onDetail: (_) async {
        if (fail) throw const ApiException(code: 'NOT_FOUND', message: 'Prescription with id 1 not found', status: 404);
        return fakeDetail();
      },
    );
    await pumpWith(tester, repo);
    expect(find.text('Not found'), findsOneWidget);
    expect(find.text('Prescription with id 1 not found'), findsOneWidget);

    fail = false;
    await tester.tap(find.text('Retry'));
    await tester.pumpAndSettle();
    expect(repo.detailCalls, 2);
    expect(find.text(fakeDisclaimer), findsOneWidget);
  });

  testWidgets('offers Delete only to the uploader, and deletes after confirming', (tester) async {
    await pumpDetail(tester, detail: fakeDetail());
    await openMenu(tester);
    expect(find.text('Report this prescription'), findsOneWidget);
    expect(find.text('Delete'), findsNothing);
    await tester.tapAt(Offset.zero);
    await tester.pumpAndSettle();

    final repo = await pumpDetail(tester, detail: fakeDetail(isMine: true));
    await openMenu(tester);
    await tester.tap(find.text('Delete'));
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const Key('confirm-delete')));
    await tester.pumpAndSettle();
    expect(repo.deleted, [1]);
  });

  testWidgets('verifies another reading after confirming, never your own', (tester) async {
    final mine = fakeReading(id: 3, text: 'my reading', isMine: true);
    final theirs = fakeReading(id: 4, text: 'their reading');
    final repo = await pumpDetail(tester, detail: fakeDetail(transcriptions: [mine, theirs]));
    expect(find.byKey(const Key('verify-3')), findsNothing);

    await tester.tap(find.byKey(const Key('verify-4')));
    await tester.pumpAndSettle();
    expect(find.text('Are you sure this is the correct reading of the prescription? This marks the reading as verified.'),
        findsOneWidget);
    await tester.tap(find.byKey(const Key('confirm-verify')));
    await tester.pumpAndSettle();
    expect(repo.verified, [4]);
    expect(find.text('Marked as the verified reading'), findsOneWidget);
  });

  testWidgets('lists comments and sends a new one', (tester) async {
    final repo = await pumpDetail(
      tester,
      detail: fakeDetail(commentsCount: 1),
      comments: [PrescriptionComment(id: 1, text: 'Looks like 5 days', isMine: true, createdAt: DateTime.now())],
    );
    expect(find.text('COMMENTS (1)'), findsOneWidget);
    expect(find.text('Looks like 5 days'), findsOneWidget);
    expect(find.text('You \u00B7 just now'), findsOneWidget);

    await tester.enterText(find.byKey(const Key('comment-field')), '  After meals  ');
    await tester.pump();
    await tester.tap(find.byKey(const Key('send-comment')));
    await tester.pumpAndSettle();
    expect(repo.addedComments.single, (id: 1, text: 'After meals'));
  });

  testWidgets('reports with a reason and confirms quietly', (tester) async {
    final repo = await pumpDetail(tester, detail: fakeDetail());
    await openMenu(tester);
    await tester.tap(find.text('Report this prescription'));
    await tester.pumpAndSettle();

    await tester.enterText(find.byKey(const Key('report-reason')), 'bad');
    await tester.pump();
    expect(tester.widget<ButtonStyleButton>(find.byKey(const Key('submit-report'))).enabled, isFalse);

    await tester.enterText(find.byKey(const Key('report-reason')), 'CNIC is visible');
    await tester.pump();
    await tester.tap(find.byKey(const Key('submit-report')));
    await tester.pumpAndSettle();
    expect(repo.reports.single, (id: 1, reason: 'CNIC is visible'));
    expect(find.text('Reported. Our team will review.'), findsOneWidget);
  });
}
