import 'package:freezed_annotation/freezed_annotation.dart';

import '../../generics/models/medicine_summary.dart';
import 'transcription_confidence.dart';

part 'prescription_transcription.freezed.dart';
part 'prescription_transcription.g.dart';

/// A reading of a prescription: what someone thinks it says.
@freezed
abstract class PrescriptionTranscription with _$PrescriptionTranscription {
  const factory PrescriptionTranscription({
    required int id,
    required String text,
    @JsonKey(unknownEnumValue: TranscriptionConfidence.medium) required TranscriptionConfidence confidence,
    required int voteCount,

    /// The first 8 characters of the verifying device's id. The app shows
    /// "Verified by the community" instead.
    String? verifiedBy,
    DateTime? verifiedAt,
    @Default(<MedicineSummary>[]) List<MedicineSummary> medicines,

    /// Whether this install wrote it. Its author can't vote on or verify it.
    @Default(false) bool isMine,

    /// Whether this install has voted on it. Only the readings list sends it.
    @Default(false) bool hasMyVote,

    /// This install's vote: 1, -1, or null.
    int? myVote,
    required DateTime createdAt,
  }) = _PrescriptionTranscription;

  const PrescriptionTranscription._();

  factory PrescriptionTranscription.fromJson(Map<String, dynamic> json) =>
      _$PrescriptionTranscriptionFromJson(json);

  bool get isVerified => verifiedAt != null;
}

/// What `POST /v1/transcriptions/:id/vote` returns.
@freezed
abstract class VoteResult with _$VoteResult {
  const factory VoteResult({
    required int transcriptionId,
    required int voteCount,
    required int myVote,
  }) = _VoteResult;

  factory VoteResult.fromJson(Map<String, dynamic> json) => _$VoteResultFromJson(json);
}
