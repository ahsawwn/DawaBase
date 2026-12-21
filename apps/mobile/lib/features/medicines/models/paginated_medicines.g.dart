// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'paginated_medicines.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_PaginatedMedicines _$PaginatedMedicinesFromJson(Map<String, dynamic> json) =>
    _PaginatedMedicines(
      items: (json['items'] as List<dynamic>)
          .map((e) => Medicine.fromJson(e as Map<String, dynamic>))
          .toList(),
      total: (json['total'] as num).toInt(),
      limit: (json['limit'] as num).toInt(),
      offset: (json['offset'] as num).toInt(),
      hasMore: json['hasMore'] as bool,
    );

Map<String, dynamic> _$PaginatedMedicinesToJson(_PaginatedMedicines instance) =>
    <String, dynamic>{
      'items': instance.items,
      'total': instance.total,
      'limit': instance.limit,
      'offset': instance.offset,
      'hasMore': instance.hasMore,
    };
