import 'package:dawabase/features/medicines/providers/medicines_providers.dart';
import 'package:dawabase/features/prescriptions/models/transcription_confidence.dart';
import 'package:dawabase/features/prescriptions/providers/prescriptions_providers.dart';
import 'package:dawabase/features/prescriptions/screens/add_transcription_screen.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fake_medicines_repository.dart';
import 'support/fake_prescriptions_repository.dart';

/// Opens the add-reading screen on top of a stand-in detail screen, so a
/// successful submit has somewhere to go back to.
Future<FakePrescriptionsRepository> pumpAddReading(
  WidgetTester tester, {
  FakeMedicinesRepository? medicines,
}) async {
  tester.view.physicalSize = const Size(1080, 2600);
  tester.view.devicePixelRatio = 2.5;
  addTearDown(tester.view.reset);
  final repo = FakePrescriptionsRepository();
  final router = GoRouter(
    initialLocation: '/prescriptions/1',
    routes: [
      GoRoute(path: '/prescriptions/:id', builder: (_, _) => const Scaffold(body: Text('Detail screen'))),
      GoRoute(
        path: '/prescriptions/:id/transcribe',
        builder: (_, s) => AddTranscriptionScreen(prescriptionId: int.parse(s.pathParameters['id']!)),
      ),
    ],
  );
  addTearDown(router.dispose);
  await tester.pumpWidget(
    ProviderScope(
      overrides: [
        prescriptionsRepositoryProvider.overrideWithValue(repo),
        if (medicines != null) medicinesRepositoryProvider.overrideWithValue(medicines),
      ],
      child: MaterialApp.router(routerConfig: router),
    ),
  );
  router.push('/prescriptions/1/transcribe');
  await tester.pumpAndSettle();
  return repo;
}

ButtonStyleButton submitButton(WidgetTester tester) =>
    tester.widget<ButtonStyleButton>(find.byKey(const Key('submit-reading')));

void main() {
  testWidgets('submits the text and confidence, then goes back', (tester) async {
    final repo = await pumpAddReading(tester);
    expect(find.text(fakeDisclaimer), findsOneWidget);
    expect(submitButton(tester).enabled, isFalse);

    await tester.enterText(find.byKey(const Key('reading-text')), '  Tab Panadol 500mg twice daily  ');
    await tester.tap(find.text('High'));
    await tester.pump();
    expect(submitButton(tester).enabled, isTrue);

    await tester.tap(find.byKey(const Key('submit-reading')));
    await tester.pumpAndSettle();
    expect(repo.created.single.id, 1);
    expect(repo.created.single.text, 'Tab Panadol 500mg twice daily');
    expect(repo.created.single.confidence, TranscriptionConfidence.high);
    expect(repo.created.single.medicineIds, isEmpty);
    expect(find.text('Detail screen'), findsOneWidget);
  });

  testWidgets('defaults to medium confidence', (tester) async {
    final repo = await pumpAddReading(tester);
    await tester.enterText(find.byKey(const Key('reading-text')), 'Something');
    await tester.pump();
    await tester.tap(find.byKey(const Key('submit-reading')));
    await tester.pumpAndSettle();
    expect(repo.created.single.confidence, TranscriptionConfidence.medium);
  });

  testWidgets('links medicines found by search, as removable chips', (tester) async {
    final medicines = FakeMedicinesRepository(
      onSearch: () async => pageOf([fakeMedicine(id: 17), fakeMedicine(id: 18, name: 'Calpol', strength: '120 mg/5 ml')]),
    );
    final repo = await pumpAddReading(tester, medicines: medicines);

    Future<void> link(String name) async {
      await tester.tap(find.byKey(const Key('add-medicine')));
      await tester.pumpAndSettle();
      await tester.enterText(find.byKey(const Key('medicine-picker-search')), 'pa');
      await tester.pump(searchDebounce);
      await tester.pumpAndSettle();
      await tester.tap(find.text(name));
      await tester.pumpAndSettle();
    }

    await link('Panadol');
    await link('Calpol');
    expect(find.text('Panadol 500 mg'), findsOneWidget);
    expect(find.text('Calpol 120 mg/5 ml'), findsOneWidget);

    await tester.tap(find.byTooltip('Remove Calpol'));
    await tester.pumpAndSettle();
    expect(find.text('Calpol 120 mg/5 ml'), findsNothing);

    await tester.enterText(find.byKey(const Key('reading-text')), 'Tab Panadol');
    await tester.pump();
    await tester.tap(find.byKey(const Key('submit-reading')));
    await tester.pumpAndSettle();
    expect(repo.created.single.medicineIds, [17]);
  });
}
