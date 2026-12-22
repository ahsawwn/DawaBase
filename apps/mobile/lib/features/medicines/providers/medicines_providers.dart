import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/device_id.dart';
import '../../../core/dio_client.dart';
import '../models/medicine.dart';
import '../models/medicine_search_query.dart';
import '../models/paginated_medicines.dart';
import '../repository/medicines_repository.dart';

/// The app's single HTTP client for the DawaBase API.
final dioProvider = Provider<Dio>(
  (ref) => createDioClient(deviceId: ref.watch(deviceIdProvider)),
);

final medicinesRepositoryProvider = Provider<MedicinesRepository>(
  (ref) => MedicinesRepository(ref.watch(dioProvider)),
);

/// The search as typed, updated on every keystroke.
final medicineSearchQueryProvider = StateProvider<MedicineSearchQuery>(
  (ref) => const MedicineSearchQuery(),
);

/// How long the text must stay unchanged before a search runs.
const searchDebounce = Duration(milliseconds: 350);

/// [medicineSearchQueryProvider], delayed until the text has been stable for
/// [searchDebounce]. Changes that leave the text alone (filters, limit)
/// apply immediately.
final debouncedSearchQueryProvider =
    NotifierProvider<DebouncedSearchQuery, MedicineSearchQuery>(
  DebouncedSearchQuery.new,
);

class DebouncedSearchQuery extends Notifier<MedicineSearchQuery> {
  Timer? _timer;

  @override
  MedicineSearchQuery build() {
    ref.onDispose(() => _timer?.cancel());
    ref.listen<MedicineSearchQuery>(medicineSearchQueryProvider, (_, next) {
      _timer?.cancel();
      if (next.q == state.q) {
        state = next;
      } else {
        _timer = Timer(searchDebounce, () => state = next);
      }
    });
    return ref.read(medicineSearchQueryProvider);
  }
}

/// The first page of results for the debounced search.
final medicineSearchResultsProvider = FutureProvider<PaginatedMedicines>((ref) {
  final query = ref.watch(debouncedSearchQueryProvider);
  return ref.watch(medicinesRepositoryProvider).search(
        q: query.q?.trim(),
        dosageForm: query.dosageForm,
        genericId: query.genericId,
        manufacturerId: query.manufacturerId,
        categoryId: query.categoryId,
        limit: query.limit,
      );
});

/// One medicine, by id.
final medicineDetailProvider = FutureProvider.family<Medicine, int>(
  (ref, id) => ref.watch(medicinesRepositoryProvider).getById(id),
);
