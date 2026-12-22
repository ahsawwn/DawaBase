import 'package:dawabase/core/dio_client.dart';
import 'package:dawabase/features/prescriptions/models/prescription.dart';
import 'package:dawabase/features/prescriptions/models/prescription_status.dart';
import 'package:dawabase/features/prescriptions/providers/image_source_picker.dart';
import 'package:dawabase/features/prescriptions/providers/prescriptions_providers.dart';
import 'package:dawabase/features/prescriptions/screens/upload_prescription_screen.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fake_prescriptions_repository.dart';

Future<void> pumpUpload(
  WidgetTester tester,
  FakePrescriptionsRepository repo, {
  PhotoPicker? picker,
}) async {
  tester.view.physicalSize = const Size(1080, 2400);
  tester.view.devicePixelRatio = 2.5;
  addTearDown(tester.view.reset);
  final router = GoRouter(
    initialLocation: '/prescriptions/upload',
    routes: [
      GoRoute(path: '/prescriptions/upload', builder: (_, _) => const UploadPrescriptionScreen()),
      GoRoute(path: '/prescriptions/:id', builder: (_, s) => Text('Detail ${s.pathParameters['id']}')),
    ],
  );
  addTearDown(router.dispose);
  await tester.pumpWidget(
    ProviderScope(
      overrides: [
        prescriptionsRepositoryProvider.overrideWithValue(repo),
        photoPickerProvider.overrideWithValue(picker ?? (_) async => '/photos/rx.jpg'),
      ],
      child: MaterialApp.router(routerConfig: router),
    ),
  );
  await tester.pumpAndSettle();
}

ButtonStyleButton uploadButton(WidgetTester tester) =>
    tester.widget<ButtonStyleButton>(find.byKey(const Key('upload-button')));

Future<void> pickFromGallery(WidgetTester tester) async {
  await tester.tap(find.byKey(const Key('choose-photo')));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('the privacy checkbox gates the upload button', (tester) async {
    await pumpUpload(tester, FakePrescriptionsRepository());
    expect(find.text(fakeDisclaimer), findsOneWidget);
    expect(find.byKey(const Key('upload-button')), findsNothing); // no photo yet

    await pickFromGallery(tester);
    expect(find.text(privacyConfirmation), findsOneWidget);
    expect(uploadButton(tester).enabled, isFalse);

    await tester.tap(find.byKey(const Key('privacy-checkbox')));
    await tester.pump();
    expect(uploadButton(tester).enabled, isTrue);

    await tester.tap(find.byKey(const Key('privacy-checkbox')));
    await tester.pump();
    expect(uploadButton(tester).enabled, isFalse);
  });

  testWidgets('a new photo needs a new confirmation', (tester) async {
    await pumpUpload(tester, FakePrescriptionsRepository());
    await pickFromGallery(tester);
    await tester.tap(find.byKey(const Key('privacy-checkbox')));
    await tester.pump();
    await tester.tap(find.byKey(const Key('retake')));
    await tester.pumpAndSettle();
    await pickFromGallery(tester);
    expect(uploadButton(tester).enabled, isFalse);
  });

  testWidgets('a successful upload opens the new prescription', (tester) async {
    final repo = FakePrescriptionsRepository(
      onUpload: (_, _, _) async => CreatedPrescription(
        id: 42,
        status: PrescriptionStatus.pending,
        disclaimer: fakeDisclaimer,
        createdAt: DateTime.now(),
      ),
    );
    await pumpUpload(tester, repo);
    await pickFromGallery(tester);
    await tester.enterText(find.byKey(const Key('city-field')), 'Karachi');
    await tester.enterText(find.byKey(const Key('notes-field')), 'Hard to read');
    await tester.tap(find.byKey(const Key('privacy-checkbox')));
    await tester.pump();
    await tester.tap(find.byKey(const Key('upload-button')));
    await tester.pumpAndSettle();

    expect(repo.uploads.single, (path: '/photos/rx.jpg', city: 'Karachi', notes: 'Hard to read'));
    expect(find.text('Detail 42'), findsOneWidget);
  });

  testWidgets('an upload error shows its message in a snackbar', (tester) async {
    final repo = FakePrescriptionsRepository(
      onUpload: (_, _, _) async =>
          throw const ApiException(code: 'BAD_REQUEST', message: 'Image must be 5 MB or smaller', status: 400),
    );
    await pumpUpload(tester, repo);
    await pickFromGallery(tester);
    await tester.tap(find.byKey(const Key('privacy-checkbox')));
    await tester.pump();
    await tester.tap(find.byKey(const Key('upload-button')));
    await tester.pumpAndSettle();

    expect(find.text('Image must be 5 MB or smaller'), findsOneWidget);
    expect(find.byKey(const Key('upload-button')), findsOneWidget); // still on the form
    expect(uploadButton(tester).enabled, isTrue);
  });

  testWidgets('explains how to turn camera access back on', (tester) async {
    await pumpUpload(
      tester,
      FakePrescriptionsRepository(),
      picker: (source) async => throw PhotoAccessDenied(source),
    );
    await tester.tap(find.byKey(const Key('take-photo')));
    await tester.pumpAndSettle();
    expect(
      find.text('Camera access is off for DawaBase. Enable camera permission in Settings to take a photo.'),
      findsOneWidget,
    );
  });
}
