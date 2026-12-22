import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../medicines/providers/medicines_providers.dart';
import '../models/prescription.dart';
import '../models/prescription_comment.dart';
import '../models/prescription_detail.dart';
import '../models/prescription_status.dart';
import '../models/prescription_transcription.dart';
import '../repository/prescriptions_repository.dart';

final prescriptionsRepositoryProvider = Provider<PrescriptionsRepository>(
  (ref) => PrescriptionsRepository(ref.watch(dioProvider)),
);

/// The feed's filter chips.
enum PrescriptionFeedFilter {
  all('All', null),
  needsReading('Needs reading', PrescriptionStatus.pending),
  verified('Verified', PrescriptionStatus.verified);

  const PrescriptionFeedFilter(this.label, this.status);

  final String label;

  /// The `?status=` it asks for; null shows every visible prescription.
  final PrescriptionStatus? status;
}

/// The feed's selected filter.
final prescriptionFeedFilterProvider = StateProvider<PrescriptionFeedFilter>(
  (ref) => PrescriptionFeedFilter.all,
);

/// The newest prescriptions for a filter (the API's maximum page, 50).
final prescriptionsFeedProvider =
    FutureProvider.autoDispose.family<PaginatedPrescriptions, PrescriptionFeedFilter>(
  (ref, filter) => ref.watch(prescriptionsRepositoryProvider).list(status: filter.status, limit: 50),
);

/// One prescription, with its verified reading and counts.
final prescriptionDetailProvider = FutureProvider.autoDispose.family<PrescriptionDetail, int>(
  (ref, id) => ref.watch(prescriptionsRepositoryProvider).detail(id),
);

/// All readings of a prescription, best first, with this install's votes.
final prescriptionTranscriptionsProvider =
    FutureProvider.autoDispose.family<List<PrescriptionTranscription>, int>(
  (ref, id) => ref.watch(prescriptionsRepositoryProvider).transcriptions(id),
);

/// A prescription's comments, oldest first.
final prescriptionCommentsProvider = FutureProvider.autoDispose.family<List<PrescriptionComment>, int>(
  (ref, id) => ref.watch(prescriptionsRepositoryProvider).comments(id),
);

/// Refetches everything the detail screen shows, after a write.
void refreshPrescription(WidgetRef ref, int id) {
  ref.invalidate(prescriptionDetailProvider(id));
  ref.invalidate(prescriptionTranscriptionsProvider(id));
  ref.invalidate(prescriptionCommentsProvider(id));
}
