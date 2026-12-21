// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'medicine.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_Medicine _$MedicineFromJson(Map<String, dynamic> json) => _Medicine(
  id: (json['id'] as num).toInt(),
  name: json['name'] as String,
  generic: GenericRef.fromJson(json['generic'] as Map<String, dynamic>),
  manufacturer: ManufacturerRef.fromJson(
    json['manufacturer'] as Map<String, dynamic>,
  ),
  category: json['category'] == null
      ? null
      : CategoryRef.fromJson(json['category'] as Map<String, dynamic>),
  dosageForm: json['dosageForm'] as String,
  strength: json['strength'] as String,
  packSize: json['packSize'] as String?,
  description: json['description'] as String?,
  pricePkr: json['pricePkr'] as String?,
  isActive: json['isActive'] as bool,
  source: json['source'] == null
      ? null
      : MedicineSourceRef.fromJson(json['source'] as Map<String, dynamic>),
  sourceUrl: json['sourceUrl'] as String?,
  sourceRecordId: json['sourceRecordId'] as String?,
  verified: json['verified'] as bool?,
  verifiedAt: json['verifiedAt'] as String?,
  verifiedBy: json['verifiedBy'] as String?,
  lastSyncedAt: json['lastSyncedAt'] as String?,
);

Map<String, dynamic> _$MedicineToJson(_Medicine instance) => <String, dynamic>{
  'id': instance.id,
  'name': instance.name,
  'generic': instance.generic,
  'manufacturer': instance.manufacturer,
  'category': instance.category,
  'dosageForm': instance.dosageForm,
  'strength': instance.strength,
  'packSize': instance.packSize,
  'description': instance.description,
  'pricePkr': instance.pricePkr,
  'isActive': instance.isActive,
  'source': instance.source,
  'sourceUrl': instance.sourceUrl,
  'sourceRecordId': instance.sourceRecordId,
  'verified': instance.verified,
  'verifiedAt': instance.verifiedAt,
  'verifiedBy': instance.verifiedBy,
  'lastSyncedAt': instance.lastSyncedAt,
};

_GenericRef _$GenericRefFromJson(Map<String, dynamic> json) =>
    _GenericRef(id: (json['id'] as num).toInt(), name: json['name'] as String);

Map<String, dynamic> _$GenericRefToJson(_GenericRef instance) =>
    <String, dynamic>{'id': instance.id, 'name': instance.name};

_ManufacturerRef _$ManufacturerRefFromJson(Map<String, dynamic> json) =>
    _ManufacturerRef(
      id: (json['id'] as num).toInt(),
      name: json['name'] as String,
      country: json['country'] as String?,
    );

Map<String, dynamic> _$ManufacturerRefToJson(_ManufacturerRef instance) =>
    <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
      'country': instance.country,
    };

_CategoryRef _$CategoryRefFromJson(Map<String, dynamic> json) =>
    _CategoryRef(id: (json['id'] as num).toInt(), name: json['name'] as String);

Map<String, dynamic> _$CategoryRefToJson(_CategoryRef instance) =>
    <String, dynamic>{'id': instance.id, 'name': instance.name};

_MedicineSourceRef _$MedicineSourceRefFromJson(Map<String, dynamic> json) =>
    _MedicineSourceRef(
      id: (json['id'] as num).toInt(),
      code: json['code'] as String,
      name: json['name'] as String,
      homepageUrl: json['homepageUrl'] as String?,
    );

Map<String, dynamic> _$MedicineSourceRefToJson(_MedicineSourceRef instance) =>
    <String, dynamic>{
      'id': instance.id,
      'code': instance.code,
      'name': instance.name,
      'homepageUrl': instance.homepageUrl,
    };
