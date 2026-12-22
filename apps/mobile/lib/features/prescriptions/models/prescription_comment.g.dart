// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'prescription_comment.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_PrescriptionComment _$PrescriptionCommentFromJson(Map<String, dynamic> json) =>
    _PrescriptionComment(
      id: (json['id'] as num).toInt(),
      text: json['text'] as String,
      isMine: json['isMine'] as bool? ?? false,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );

Map<String, dynamic> _$PrescriptionCommentToJson(
  _PrescriptionComment instance,
) => <String, dynamic>{
  'id': instance.id,
  'text': instance.text,
  'isMine': instance.isMine,
  'createdAt': instance.createdAt.toIso8601String(),
};
