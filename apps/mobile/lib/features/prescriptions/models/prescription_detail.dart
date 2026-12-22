import 'package:freezed_annotation/freezed_annotation.dart';

import 'prescription_status.dart';
import 'prescription_transcription.dart';

part 'prescription_detail.freezed.dart';
part 'prescription_detail.g.dart';

/// One prescription (`GET /v1/prescriptions/:id`), with its verified reading
/// and its five best readings.
@freezed
abstract class PrescriptionDetail with _$PrescriptionDetail {
  const factory PrescriptionDetail({
    required int id,
    @JsonKey(unknownEnumValue: PrescriptionStatus.unknown) required PrescriptionStatus status,
    String? city,
    String? notes,

    /// "Community reading only. NOT medical advice. ..." Shown on screen.
    required String disclaimer,
    int? imageWidth,
    int? imageHeight,
    int? imageSizeBytes,
    PrescriptionTranscription? verifiedTranscription,
    @Default(<PrescriptionTranscription>[]) List<PrescriptionTranscription> transcriptions,

    /// All readings, not just the five included.
    @Default(0) int transcriptionCount,
    @Default(0) int commentsCount,

    /// Whether this install uploaded it, and so may delete it.
    @Default(false) bool isMine,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _PrescriptionDetail;

  factory PrescriptionDetail.fromJson(Map<String, dynamic> json) =>
      _$PrescriptionDetailFromJson(json);
}
