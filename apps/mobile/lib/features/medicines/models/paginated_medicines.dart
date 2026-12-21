import 'package:freezed_annotation/freezed_annotation.dart';

import 'medicine.dart';

part 'paginated_medicines.freezed.dart';
part 'paginated_medicines.g.dart';

/// One page of `GET /v1/medicines`.
@freezed
abstract class PaginatedMedicines with _$PaginatedMedicines {
  const factory PaginatedMedicines({
    required List<Medicine> items,
    required int total,
    required int limit,
    required int offset,
    required bool hasMore,
  }) = _PaginatedMedicines;

  factory PaginatedMedicines.fromJson(Map<String, dynamic> json) =>
      _$PaginatedMedicinesFromJson(json);
}
