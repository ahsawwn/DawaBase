import 'package:freezed_annotation/freezed_annotation.dart';

import 'medicine_summary.dart';

part 'generic.freezed.dart';
part 'generic.g.dart';

/// A generic (active ingredient) as returned by `GET /v1/generics`.
@freezed
abstract class Generic with _$Generic {
  const factory Generic({
    required int id,
    required String name,
    String? description,
  }) = _Generic;

  factory Generic.fromJson(Map<String, dynamic> json) =>
      _$GenericFromJson(json);
}

/// A generic with the medicines that contain it, from `GET /v1/generics/:id`.
@freezed
abstract class GenericDetail with _$GenericDetail {
  const factory GenericDetail({
    required int id,
    required String name,
    String? description,
    required List<MedicineSummary> medicines,
  }) = _GenericDetail;

  factory GenericDetail.fromJson(Map<String, dynamic> json) =>
      _$GenericDetailFromJson(json);
}
