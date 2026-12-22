// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'manufacturer.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_Manufacturer _$ManufacturerFromJson(Map<String, dynamic> json) =>
    _Manufacturer(
      id: (json['id'] as num).toInt(),
      name: json['name'] as String,
      country: json['country'] as String?,
      website: json['website'] as String?,
    );

Map<String, dynamic> _$ManufacturerToJson(_Manufacturer instance) =>
    <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
      'country': instance.country,
      'website': instance.website,
    };

_ManufacturerDetail _$ManufacturerDetailFromJson(Map<String, dynamic> json) =>
    _ManufacturerDetail(
      id: (json['id'] as num).toInt(),
      name: json['name'] as String,
      country: json['country'] as String?,
      website: json['website'] as String?,
      medicines: (json['medicines'] as List<dynamic>)
          .map((e) => MedicineSummary.fromJson(e as Map<String, dynamic>))
          .toList(),
    );

Map<String, dynamic> _$ManufacturerDetailToJson(_ManufacturerDetail instance) =>
    <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
      'country': instance.country,
      'website': instance.website,
      'medicines': instance.medicines,
    };
