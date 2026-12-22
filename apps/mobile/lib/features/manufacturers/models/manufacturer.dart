import 'package:freezed_annotation/freezed_annotation.dart';

import '../../generics/models/medicine_summary.dart';

part 'manufacturer.freezed.dart';
part 'manufacturer.g.dart';

/// A manufacturer as returned by `GET /v1/manufacturers`.
@freezed
abstract class Manufacturer with _$Manufacturer {
  const factory Manufacturer({
    required int id,
    required String name,
    String? country,
    String? website,
  }) = _Manufacturer;

  factory Manufacturer.fromJson(Map<String, dynamic> json) =>
      _$ManufacturerFromJson(json);
}

/// A manufacturer with its products, from `GET /v1/manufacturers/:id`.
@freezed
abstract class ManufacturerDetail with _$ManufacturerDetail {
  const factory ManufacturerDetail({
    required int id,
    required String name,
    String? country,
    String? website,
    required List<MedicineSummary> medicines,
  }) = _ManufacturerDetail;

  factory ManufacturerDetail.fromJson(Map<String, dynamic> json) =>
      _$ManufacturerDetailFromJson(json);
}
