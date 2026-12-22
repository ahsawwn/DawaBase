import 'package:freezed_annotation/freezed_annotation.dart';

import 'prescription_status.dart';

part 'prescription.freezed.dart';
part 'prescription.g.dart';

/// A prescription in the feed (`GET /v1/prescriptions`). The image itself
/// comes from `GET /v1/prescriptions/:id/image`.
@freezed
abstract class Prescription with _$Prescription {
  const factory Prescription({
    required int id,
    @JsonKey(unknownEnumValue: PrescriptionStatus.unknown) required PrescriptionStatus status,
    String? city,
    String? notes,
    int? imageWidth,
    int? imageHeight,
    required int transcriptionCount,
    required bool hasVerifiedReading,
    required DateTime createdAt,
  }) = _Prescription;

  factory Prescription.fromJson(Map<String, dynamic> json) => _$PrescriptionFromJson(json);
}

/// One page of the feed, with the API's disclaimer.
@freezed
abstract class PaginatedPrescriptions with _$PaginatedPrescriptions {
  const factory PaginatedPrescriptions({
    required List<Prescription> items,
    required int total,
    required int limit,
    required int offset,
    required bool hasMore,
    required String disclaimer,
  }) = _PaginatedPrescriptions;

  factory PaginatedPrescriptions.fromJson(Map<String, dynamic> json) =>
      _$PaginatedPrescriptionsFromJson(json);
}

/// What `POST /v1/prescriptions` returns.
@freezed
abstract class CreatedPrescription with _$CreatedPrescription {
  const factory CreatedPrescription({
    required int id,
    @JsonKey(unknownEnumValue: PrescriptionStatus.unknown) required PrescriptionStatus status,
    required String disclaimer,
    required DateTime createdAt,
  }) = _CreatedPrescription;

  factory CreatedPrescription.fromJson(Map<String, dynamic> json) =>
      _$CreatedPrescriptionFromJson(json);
}
