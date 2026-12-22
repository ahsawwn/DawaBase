// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'prescription.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_Prescription _$PrescriptionFromJson(Map<String, dynamic> json) =>
    _Prescription(
      id: (json['id'] as num).toInt(),
      status: $enumDecode(
        _$PrescriptionStatusEnumMap,
        json['status'],
        unknownValue: PrescriptionStatus.unknown,
      ),
      city: json['city'] as String?,
      notes: json['notes'] as String?,
      imageWidth: (json['imageWidth'] as num?)?.toInt(),
      imageHeight: (json['imageHeight'] as num?)?.toInt(),
      transcriptionCount: (json['transcriptionCount'] as num).toInt(),
      hasVerifiedReading: json['hasVerifiedReading'] as bool,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );

Map<String, dynamic> _$PrescriptionToJson(_Prescription instance) =>
    <String, dynamic>{
      'id': instance.id,
      'status': _$PrescriptionStatusEnumMap[instance.status]!,
      'city': instance.city,
      'notes': instance.notes,
      'imageWidth': instance.imageWidth,
      'imageHeight': instance.imageHeight,
      'transcriptionCount': instance.transcriptionCount,
      'hasVerifiedReading': instance.hasVerifiedReading,
      'createdAt': instance.createdAt.toIso8601String(),
    };

const _$PrescriptionStatusEnumMap = {
  PrescriptionStatus.pending: 'PENDING',
  PrescriptionStatus.verified: 'VERIFIED',
  PrescriptionStatus.rejected: 'REJECTED',
  PrescriptionStatus.archived: 'ARCHIVED',
  PrescriptionStatus.unknown: 'UNKNOWN',
};

_PaginatedPrescriptions _$PaginatedPrescriptionsFromJson(
  Map<String, dynamic> json,
) => _PaginatedPrescriptions(
  items: (json['items'] as List<dynamic>)
      .map((e) => Prescription.fromJson(e as Map<String, dynamic>))
      .toList(),
  total: (json['total'] as num).toInt(),
  limit: (json['limit'] as num).toInt(),
  offset: (json['offset'] as num).toInt(),
  hasMore: json['hasMore'] as bool,
  disclaimer: json['disclaimer'] as String,
);

Map<String, dynamic> _$PaginatedPrescriptionsToJson(
  _PaginatedPrescriptions instance,
) => <String, dynamic>{
  'items': instance.items,
  'total': instance.total,
  'limit': instance.limit,
  'offset': instance.offset,
  'hasMore': instance.hasMore,
  'disclaimer': instance.disclaimer,
};

_CreatedPrescription _$CreatedPrescriptionFromJson(Map<String, dynamic> json) =>
    _CreatedPrescription(
      id: (json['id'] as num).toInt(),
      status: $enumDecode(
        _$PrescriptionStatusEnumMap,
        json['status'],
        unknownValue: PrescriptionStatus.unknown,
      ),
      disclaimer: json['disclaimer'] as String,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );

Map<String, dynamic> _$CreatedPrescriptionToJson(
  _CreatedPrescription instance,
) => <String, dynamic>{
  'id': instance.id,
  'status': _$PrescriptionStatusEnumMap[instance.status]!,
  'disclaimer': instance.disclaimer,
  'createdAt': instance.createdAt.toIso8601String(),
};
