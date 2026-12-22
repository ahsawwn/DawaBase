import 'package:freezed_annotation/freezed_annotation.dart';

part 'medicine_summary.freezed.dart';
part 'medicine_summary.g.dart';

/// A medicine as listed inside a generic, category or manufacturer detail
/// response (`medicines[]`).
@freezed
abstract class MedicineSummary with _$MedicineSummary {
  const factory MedicineSummary({
    required int id,
    required String name,
    required String strength,
    required String dosageForm,
    bool? verified,
  }) = _MedicineSummary;

  factory MedicineSummary.fromJson(Map<String, dynamic> json) =>
      _$MedicineSummaryFromJson(json);
}
