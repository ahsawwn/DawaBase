import 'package:json_annotation/json_annotation.dart';

/// Where a prescription is in its life (ADR-0007). The API sends the names
/// in capitals, e.g. `PENDING`.
@JsonEnum(fieldRename: FieldRename.screamingSnake)
enum PrescriptionStatus {
  /// Waiting for a reading to be verified.
  pending,

  /// A person verified one of its readings.
  verified,

  /// Hidden by a moderator.
  rejected,

  /// Hidden by a moderator.
  archived,

  /// A status this version of the app doesn't know.
  unknown;

  /// The value the API expects in `?status=`.
  String get apiValue => name.toUpperCase();
}
