import 'package:dawabase/features/prescriptions/models/prescription_transcription.dart';
import 'package:dawabase/features/prescriptions/providers/prescriptions_providers.dart';
import 'package:dawabase/features/prescriptions/widgets/reading_card.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fake_prescriptions_repository.dart';

Future<FakePrescriptionsRepository> pumpVotes(WidgetTester tester, PrescriptionTranscription reading) async {
  final repo = FakePrescriptionsRepository();
  await tester.pumpWidget(
    ProviderScope(
      overrides: [prescriptionsRepositoryProvider.overrideWithValue(repo)],
      child: MaterialApp(
        home: Scaffold(body: Center(child: VoteControls(prescriptionId: 1, transcription: reading))),
      ),
    ),
  );
  return repo;
}

IconButton arrow(WidgetTester tester, String direction, int id) =>
    tester.widget<IconButton>(find.byKey(Key('vote-$direction-$id')));

void main() {
  testWidgets('voting up sends +1, voting down sends -1', (tester) async {
    final repo = await pumpVotes(tester, fakeReading(id: 5, voteCount: 2));
    expect(find.text('2'), findsOneWidget);
    await tester.tap(find.bySemanticsLabel('Vote up reading'));
    await tester.pumpAndSettle();
    await tester.tap(find.bySemanticsLabel('Vote down reading'));
    await tester.pumpAndSettle();
    expect(repo.votes, [(transcriptionId: 5, vote: 1), (transcriptionId: 5, vote: -1)]);
  });

  testWidgets('highlights the vote this device already gave', (tester) async {
    await pumpVotes(tester, fakeReading(id: 5, myVote: 1));
    expect(arrow(tester, 'up', 5).isSelected, isTrue);
    expect(arrow(tester, 'down', 5).isSelected, isFalse);
  });

  testWidgets('tapping the current vote again sends nothing', (tester) async {
    final repo = await pumpVotes(tester, fakeReading(id: 5, myVote: -1));
    await tester.tap(find.byKey(const Key('vote-down-5')));
    await tester.pumpAndSettle();
    expect(repo.votes, isEmpty);
  });

  testWidgets("can't vote on your own reading", (tester) async {
    final repo = await pumpVotes(tester, fakeReading(id: 5, isMine: true));
    expect(arrow(tester, 'up', 5).onPressed, isNull);
    expect(arrow(tester, 'down', 5).onPressed, isNull);
    await tester.tap(find.byKey(const Key('vote-up-5')), warnIfMissed: false);
    await tester.pumpAndSettle();
    expect(repo.votes, isEmpty);
  });
}
