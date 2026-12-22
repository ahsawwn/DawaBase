// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'medicine_summary.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_MedicineSummary _$MedicineSummaryFromJson(Map<String, dynamic> json) =>
    _MedicineSummary(
      id: (json['id'] as num).toInt(),
      name: json['name'] as String,
      strength: json['strength'] as String,
      dosageForm: json['dosageForm'] as String,
      verified: json['verified'] as bool?,
    );

Map<String, dynamic> _$MedicineSummaryToJson(_MedicineSummary instance) =>
    <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
      'strength': instance.strength,
      'dosageForm': instance.dosageForm,
      'verified': instance.verified,
    };
