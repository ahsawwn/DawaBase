// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'prescription_transcription.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_PrescriptionTranscription _$PrescriptionTranscriptionFromJson(
  Map<String, dynamic> json,
) => _PrescriptionTranscription(
  id: (json['id'] as num).toInt(),
  text: json['text'] as String,
  confidence: $enumDecode(
    _$TranscriptionConfidenceEnumMap,
    json['confidence'],
    unknownValue: TranscriptionConfidence.medium,
  ),
  voteCount: (json['voteCount'] as num).toInt(),
  verifiedBy: json['verifiedBy'] as String?,
  verifiedAt: json['verifiedAt'] == null
      ? null
      : DateTime.parse(json['verifiedAt'] as String),
  medicines:
      (json['medicines'] as List<dynamic>?)
          ?.map((e) => MedicineSummary.fromJson(e as Map<String, dynamic>))
          .toList() ??
      const <MedicineSummary>[],
  isMine: json['isMine'] as bool? ?? false,
  hasMyVote: json['hasMyVote'] as bool? ?? false,
  myVote: (json['myVote'] as num?)?.toInt(),
  createdAt: DateTime.parse(json['createdAt'] as String),
);

Map<String, dynamic> _$PrescriptionTranscriptionToJson(
  _PrescriptionTranscription instance,
) => <String, dynamic>{
  'id': instance.id,
  'text': instance.text,
  'confidence': _$TranscriptionConfidenceEnumMap[instance.confidence]!,
  'voteCount': instance.voteCount,
  'verifiedBy': instance.verifiedBy,
  'verifiedAt': instance.verifiedAt?.toIso8601String(),
  'medicines': instance.medicines,
  'isMine': instance.isMine,
  'hasMyVote': instance.hasMyVote,
  'myVote': instance.myVote,
  'createdAt': instance.createdAt.toIso8601String(),
};

const _$TranscriptionConfidenceEnumMap = {
  TranscriptionConfidence.low: 'LOW',
  TranscriptionConfidence.medium: 'MEDIUM',
  TranscriptionConfidence.high: 'HIGH',
};

_VoteResult _$VoteResultFromJson(Map<String, dynamic> json) => _VoteResult(
  transcriptionId: (json['transcriptionId'] as num).toInt(),
  voteCount: (json['voteCount'] as num).toInt(),
  myVote: (json['myVote'] as num).toInt(),
);

Map<String, dynamic> _$VoteResultToJson(_VoteResult instance) =>
    <String, dynamic>{
      'transcriptionId': instance.transcriptionId,
      'voteCount': instance.voteCount,
      'myVote': instance.myVote,
    };
