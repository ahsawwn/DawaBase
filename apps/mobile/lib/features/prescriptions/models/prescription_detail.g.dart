// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'prescription_detail.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_PrescriptionDetail _$PrescriptionDetailFromJson(Map<String, dynamic> json) =>
    _PrescriptionDetail(
      id: (json['id'] as num).toInt(),
      status: $enumDecode(
        _$PrescriptionStatusEnumMap,
        json['status'],
        unknownValue: PrescriptionStatus.unknown,
      ),
      city: json['city'] as String?,
      notes: json['notes'] as String?,
      disclaimer: json['disclaimer'] as String,
      imageWidth: (json['imageWidth'] as num?)?.toInt(),
      imageHeight: (json['imageHeight'] as num?)?.toInt(),
      imageSizeBytes: (json['imageSizeBytes'] as num?)?.toInt(),
      verifiedTranscription: json['verifiedTranscription'] == null
          ? null
          : PrescriptionTranscription.fromJson(
              json['verifiedTranscription'] as Map<String, dynamic>,
            ),
      transcriptions:
          (json['transcriptions'] as List<dynamic>?)
              ?.map(
                (e) => PrescriptionTranscription.fromJson(
                  e as Map<String, dynamic>,
                ),
              )
              .toList() ??
          const <PrescriptionTranscription>[],
      transcriptionCount: (json['transcriptionCount'] as num?)?.toInt() ?? 0,
      commentsCount: (json['commentsCount'] as num?)?.toInt() ?? 0,
      isMine: json['isMine'] as bool? ?? false,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );

Map<String, dynamic> _$PrescriptionDetailToJson(_PrescriptionDetail instance) =>
    <String, dynamic>{
      'id': instance.id,
      'status': _$PrescriptionStatusEnumMap[instance.status]!,
      'city': instance.city,
      'notes': instance.notes,
      'disclaimer': instance.disclaimer,
      'imageWidth': instance.imageWidth,
      'imageHeight': instance.imageHeight,
      'imageSizeBytes': instance.imageSizeBytes,
      'verifiedTranscription': instance.verifiedTranscription,
      'transcriptions': instance.transcriptions,
      'transcriptionCount': instance.transcriptionCount,
      'commentsCount': instance.commentsCount,
      'isMine': instance.isMine,
      'createdAt': instance.createdAt.toIso8601String(),
      'updatedAt': instance.updatedAt.toIso8601String(),
    };

const _$PrescriptionStatusEnumMap = {
  PrescriptionStatus.pending: 'PENDING',
  PrescriptionStatus.verified: 'VERIFIED',
  PrescriptionStatus.rejected: 'REJECTED',
  PrescriptionStatus.archived: 'ARCHIVED',
  PrescriptionStatus.unknown: 'UNKNOWN',
};
