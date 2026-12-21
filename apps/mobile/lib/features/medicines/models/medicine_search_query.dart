import 'package:freezed_annotation/freezed_annotation.dart';

part 'medicine_search_query.freezed.dart';

/// What the user is searching for on the medicine search screen.
@freezed
abstract class MedicineSearchQuery with _$MedicineSearchQuery {
  const factory MedicineSearchQuery({
    String? q,
    String? dosageForm,
    int? genericId,
    int? manufacturerId,
    int? categoryId,
    @Default(20) int limit,
  }) = _MedicineSearchQuery;
}
