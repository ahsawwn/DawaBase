import 'package:freezed_annotation/freezed_annotation.dart';

part 'medicine.freezed.dart';
part 'medicine.g.dart';

/// A medicine as returned by `GET /v1/medicines` and `GET /v1/medicines/:id`.
///
/// Provenance fields are nullable so older or partial responses still parse.
@freezed
abstract class Medicine with _$Medicine {
  const factory Medicine({
    required int id,
    required String name,
    required GenericRef generic,
    required ManufacturerRef manufacturer,
    CategoryRef? category,
    required String dosageForm,
    required String strength,
    String? packSize,
    String? description,
    String? pricePkr, // Prisma Decimal comes as String
    required bool isActive,
    MedicineSourceRef? source,
    String? sourceUrl,
    String? sourceRecordId,
    bool? verified,
    String? verifiedAt,
    String? verifiedBy,
    String? lastSyncedAt,
  }) = _Medicine;

  factory Medicine.fromJson(Map<String, dynamic> json) =>
      _$MedicineFromJson(json);
}

@freezed
abstract class GenericRef with _$GenericRef {
  const factory GenericRef({required int id, required String name}) =
      _GenericRef;

  factory GenericRef.fromJson(Map<String, dynamic> json) =>
      _$GenericRefFromJson(json);
}

@freezed
abstract class ManufacturerRef with _$ManufacturerRef {
  const factory ManufacturerRef({
    required int id,
    required String name,
    String? country,
  }) = _ManufacturerRef;

  factory ManufacturerRef.fromJson(Map<String, dynamic> json) =>
      _$ManufacturerRefFromJson(json);
}

@freezed
abstract class CategoryRef with _$CategoryRef {
  const factory CategoryRef({required int id, required String name}) =
      _CategoryRef;

  factory CategoryRef.fromJson(Map<String, dynamic> json) =>
      _$CategoryRefFromJson(json);
}

@freezed
abstract class MedicineSourceRef with _$MedicineSourceRef {
  const factory MedicineSourceRef({
    required int id,
    required String code,
    required String name,
    String? homepageUrl,
  }) = _MedicineSourceRef;

  factory MedicineSourceRef.fromJson(Map<String, dynamic> json) =>
      _$MedicineSourceRefFromJson(json);
}
