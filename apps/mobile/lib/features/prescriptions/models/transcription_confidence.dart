import 'package:json_annotation/json_annotation.dart';

/// How sure the reader was of their reading. The API sends `LOW`, `MEDIUM`
/// or `HIGH`.
@JsonEnum(fieldRename: FieldRename.screamingSnake)
enum TranscriptionConfidence {
  low,
  medium,
  high;

  /// The value the API expects in a request body.
  String get apiValue => name.toUpperCase();

  /// "Low", "Medium" or "High".
  String get label => '${name[0].toUpperCase()}${name.substring(1)}';
}
