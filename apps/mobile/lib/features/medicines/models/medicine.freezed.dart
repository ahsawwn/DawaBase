// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'medicine.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$Medicine {

 int get id; String get name; GenericRef get generic; ManufacturerRef get manufacturer; CategoryRef? get category; String get dosageForm; String get strength; String? get packSize; String? get description; String? get pricePkr; bool get isActive; MedicineSourceRef? get source; String? get sourceUrl; String? get sourceRecordId; bool? get verified; String? get verifiedAt; String? get verifiedBy; String? get lastSyncedAt;
/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$MedicineCopyWith<Medicine> get copyWith => _$MedicineCopyWithImpl<Medicine>(this as Medicine, _$identity);

  /// Serializes this Medicine to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as Medicine;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Medicine&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.generic, _this.generic) || other.generic == _this.generic)&&(identical(other.manufacturer, _this.manufacturer) || other.manufacturer == _this.manufacturer)&&(identical(other.category, _this.category) || other.category == _this.category)&&(identical(other.dosageForm, _this.dosageForm) || other.dosageForm == _this.dosageForm)&&(identical(other.strength, _this.strength) || other.strength == _this.strength)&&(identical(other.packSize, _this.packSize) || other.packSize == _this.packSize)&&(identical(other.description, _this.description) || other.description == _this.description)&&(identical(other.pricePkr, _this.pricePkr) || other.pricePkr == _this.pricePkr)&&(identical(other.isActive, _this.isActive) || other.isActive == _this.isActive)&&(identical(other.source, _this.source) || other.source == _this.source)&&(identical(other.sourceUrl, _this.sourceUrl) || other.sourceUrl == _this.sourceUrl)&&(identical(other.sourceRecordId, _this.sourceRecordId) || other.sourceRecordId == _this.sourceRecordId)&&(identical(other.verified, _this.verified) || other.verified == _this.verified)&&(identical(other.verifiedAt, _this.verifiedAt) || other.verifiedAt == _this.verifiedAt)&&(identical(other.verifiedBy, _this.verifiedBy) || other.verifiedBy == _this.verifiedBy)&&(identical(other.lastSyncedAt, _this.lastSyncedAt) || other.lastSyncedAt == _this.lastSyncedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as Medicine;
  return Object.hash(runtimeType,_this.id,_this.name,_this.generic,_this.manufacturer,_this.category,_this.dosageForm,_this.strength,_this.packSize,_this.description,_this.pricePkr,_this.isActive,_this.source,_this.sourceUrl,_this.sourceRecordId,_this.verified,_this.verifiedAt,_this.verifiedBy,_this.lastSyncedAt);
}

@override
String toString() {
  final _this = this as Medicine;
  return 'Medicine(id: ${_this.id}, name: ${_this.name}, generic: ${_this.generic}, manufacturer: ${_this.manufacturer}, category: ${_this.category}, dosageForm: ${_this.dosageForm}, strength: ${_this.strength}, packSize: ${_this.packSize}, description: ${_this.description}, pricePkr: ${_this.pricePkr}, isActive: ${_this.isActive}, source: ${_this.source}, sourceUrl: ${_this.sourceUrl}, sourceRecordId: ${_this.sourceRecordId}, verified: ${_this.verified}, verifiedAt: ${_this.verifiedAt}, verifiedBy: ${_this.verifiedBy}, lastSyncedAt: ${_this.lastSyncedAt})';
}


}

/// @nodoc
abstract mixin class $MedicineCopyWith<$Res>  {
  factory $MedicineCopyWith(Medicine value, $Res Function(Medicine) _then) = _$MedicineCopyWithImpl;
@useResult
$Res call({
 int id, String name, GenericRef generic, ManufacturerRef manufacturer, CategoryRef? category, String dosageForm, String strength, String? packSize, String? description, String? pricePkr, bool isActive, MedicineSourceRef? source, String? sourceUrl, String? sourceRecordId, bool? verified, String? verifiedAt, String? verifiedBy, String? lastSyncedAt
});


$GenericRefCopyWith<$Res> get generic;$ManufacturerRefCopyWith<$Res> get manufacturer;$CategoryRefCopyWith<$Res>? get category;$MedicineSourceRefCopyWith<$Res>? get source;

}
/// @nodoc
class _$MedicineCopyWithImpl<$Res>
    implements $MedicineCopyWith<$Res> {
  _$MedicineCopyWithImpl(this._self, this._then);

  final Medicine _self;
  final $Res Function(Medicine) _then;

/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,Object? generic = null,Object? manufacturer = null,Object? category = freezed,Object? dosageForm = null,Object? strength = null,Object? packSize = freezed,Object? description = freezed,Object? pricePkr = freezed,Object? isActive = null,Object? source = freezed,Object? sourceUrl = freezed,Object? sourceRecordId = freezed,Object? verified = freezed,Object? verifiedAt = freezed,Object? verifiedBy = freezed,Object? lastSyncedAt = freezed,}) {
  return _then(Medicine(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,generic: null == generic ? _self.generic : generic // ignore: cast_nullable_to_non_nullable
as GenericRef,manufacturer: null == manufacturer ? _self.manufacturer : manufacturer // ignore: cast_nullable_to_non_nullable
as ManufacturerRef,category: freezed == category ? _self.category : category // ignore: cast_nullable_to_non_nullable
as CategoryRef?,dosageForm: null == dosageForm ? _self.dosageForm : dosageForm // ignore: cast_nullable_to_non_nullable
as String,strength: null == strength ? _self.strength : strength // ignore: cast_nullable_to_non_nullable
as String,packSize: freezed == packSize ? _self.packSize : packSize // ignore: cast_nullable_to_non_nullable
as String?,description: freezed == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String?,pricePkr: freezed == pricePkr ? _self.pricePkr : pricePkr // ignore: cast_nullable_to_non_nullable
as String?,isActive: null == isActive ? _self.isActive : isActive // ignore: cast_nullable_to_non_nullable
as bool,source: freezed == source ? _self.source : source // ignore: cast_nullable_to_non_nullable
as MedicineSourceRef?,sourceUrl: freezed == sourceUrl ? _self.sourceUrl : sourceUrl // ignore: cast_nullable_to_non_nullable
as String?,sourceRecordId: freezed == sourceRecordId ? _self.sourceRecordId : sourceRecordId // ignore: cast_nullable_to_non_nullable
as String?,verified: freezed == verified ? _self.verified : verified // ignore: cast_nullable_to_non_nullable
as bool?,verifiedAt: freezed == verifiedAt ? _self.verifiedAt : verifiedAt // ignore: cast_nullable_to_non_nullable
as String?,verifiedBy: freezed == verifiedBy ? _self.verifiedBy : verifiedBy // ignore: cast_nullable_to_non_nullable
as String?,lastSyncedAt: freezed == lastSyncedAt ? _self.lastSyncedAt : lastSyncedAt // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}
/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$GenericRefCopyWith<$Res> get generic {
  
  return $GenericRefCopyWith<$Res>(_self.generic, (value) {
    return _then(_self.copyWith(generic: value));
  });
}/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ManufacturerRefCopyWith<$Res> get manufacturer {
  
  return $ManufacturerRefCopyWith<$Res>(_self.manufacturer, (value) {
    return _then(_self.copyWith(manufacturer: value));
  });
}/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$CategoryRefCopyWith<$Res>? get category {
    if (_self.category == null) {
    return null;
  }

  return $CategoryRefCopyWith<$Res>(_self.category!, (value) {
    return _then(_self.copyWith(category: value));
  });
}/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$MedicineSourceRefCopyWith<$Res>? get source {
    if (_self.source == null) {
    return null;
  }

  return $MedicineSourceRefCopyWith<$Res>(_self.source!, (value) {
    return _then(_self.copyWith(source: value));
  });
}
}


/// Adds pattern-matching-related methods to [Medicine].
extension MedicinePatterns on Medicine {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Medicine value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Medicine() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Medicine value)  $default,){
final _that = this;
switch (_that) {
case _Medicine():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Medicine value)?  $default,){
final _that = this;
switch (_that) {
case _Medicine() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String name,  GenericRef generic,  ManufacturerRef manufacturer,  CategoryRef? category,  String dosageForm,  String strength,  String? packSize,  String? description,  String? pricePkr,  bool isActive,  MedicineSourceRef? source,  String? sourceUrl,  String? sourceRecordId,  bool? verified,  String? verifiedAt,  String? verifiedBy,  String? lastSyncedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Medicine() when $default != null:
return $default(_that.id,_that.name,_that.generic,_that.manufacturer,_that.category,_that.dosageForm,_that.strength,_that.packSize,_that.description,_that.pricePkr,_that.isActive,_that.source,_that.sourceUrl,_that.sourceRecordId,_that.verified,_that.verifiedAt,_that.verifiedBy,_that.lastSyncedAt);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String name,  GenericRef generic,  ManufacturerRef manufacturer,  CategoryRef? category,  String dosageForm,  String strength,  String? packSize,  String? description,  String? pricePkr,  bool isActive,  MedicineSourceRef? source,  String? sourceUrl,  String? sourceRecordId,  bool? verified,  String? verifiedAt,  String? verifiedBy,  String? lastSyncedAt)  $default,) {final _that = this;
switch (_that) {
case _Medicine():
return $default(_that.id,_that.name,_that.generic,_that.manufacturer,_that.category,_that.dosageForm,_that.strength,_that.packSize,_that.description,_that.pricePkr,_that.isActive,_that.source,_that.sourceUrl,_that.sourceRecordId,_that.verified,_that.verifiedAt,_that.verifiedBy,_that.lastSyncedAt);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String name,  GenericRef generic,  ManufacturerRef manufacturer,  CategoryRef? category,  String dosageForm,  String strength,  String? packSize,  String? description,  String? pricePkr,  bool isActive,  MedicineSourceRef? source,  String? sourceUrl,  String? sourceRecordId,  bool? verified,  String? verifiedAt,  String? verifiedBy,  String? lastSyncedAt)?  $default,) {final _that = this;
switch (_that) {
case _Medicine() when $default != null:
return $default(_that.id,_that.name,_that.generic,_that.manufacturer,_that.category,_that.dosageForm,_that.strength,_that.packSize,_that.description,_that.pricePkr,_that.isActive,_that.source,_that.sourceUrl,_that.sourceRecordId,_that.verified,_that.verifiedAt,_that.verifiedBy,_that.lastSyncedAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _Medicine implements Medicine {
  const _Medicine({required this.id, required this.name, required this.generic, required this.manufacturer, this.category, required this.dosageForm, required this.strength, this.packSize, this.description, this.pricePkr, required this.isActive, this.source, this.sourceUrl, this.sourceRecordId, this.verified, this.verifiedAt, this.verifiedBy, this.lastSyncedAt});
  factory _Medicine.fromJson(Map<String, dynamic> json) => _$MedicineFromJson(json);

@override final  int id;
@override final  String name;
@override final  GenericRef generic;
@override final  ManufacturerRef manufacturer;
@override final  CategoryRef? category;
@override final  String dosageForm;
@override final  String strength;
@override final  String? packSize;
@override final  String? description;
@override final  String? pricePkr;
@override final  bool isActive;
@override final  MedicineSourceRef? source;
@override final  String? sourceUrl;
@override final  String? sourceRecordId;
@override final  bool? verified;
@override final  String? verifiedAt;
@override final  String? verifiedBy;
@override final  String? lastSyncedAt;

/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$MedicineCopyWith<_Medicine> get copyWith => __$MedicineCopyWithImpl<_Medicine>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$MedicineToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Medicine&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name)&&(identical(other.generic, generic) || other.generic == generic)&&(identical(other.manufacturer, manufacturer) || other.manufacturer == manufacturer)&&(identical(other.category, category) || other.category == category)&&(identical(other.dosageForm, dosageForm) || other.dosageForm == dosageForm)&&(identical(other.strength, strength) || other.strength == strength)&&(identical(other.packSize, packSize) || other.packSize == packSize)&&(identical(other.description, description) || other.description == description)&&(identical(other.pricePkr, pricePkr) || other.pricePkr == pricePkr)&&(identical(other.isActive, isActive) || other.isActive == isActive)&&(identical(other.source, source) || other.source == source)&&(identical(other.sourceUrl, sourceUrl) || other.sourceUrl == sourceUrl)&&(identical(other.sourceRecordId, sourceRecordId) || other.sourceRecordId == sourceRecordId)&&(identical(other.verified, verified) || other.verified == verified)&&(identical(other.verifiedAt, verifiedAt) || other.verifiedAt == verifiedAt)&&(identical(other.verifiedBy, verifiedBy) || other.verifiedBy == verifiedBy)&&(identical(other.lastSyncedAt, lastSyncedAt) || other.lastSyncedAt == lastSyncedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,name,generic,manufacturer,category,dosageForm,strength,packSize,description,pricePkr,isActive,source,sourceUrl,sourceRecordId,verified,verifiedAt,verifiedBy,lastSyncedAt);
}

@override
String toString() {
    return 'Medicine(id: $id, name: $name, generic: $generic, manufacturer: $manufacturer, category: $category, dosageForm: $dosageForm, strength: $strength, packSize: $packSize, description: $description, pricePkr: $pricePkr, isActive: $isActive, source: $source, sourceUrl: $sourceUrl, sourceRecordId: $sourceRecordId, verified: $verified, verifiedAt: $verifiedAt, verifiedBy: $verifiedBy, lastSyncedAt: $lastSyncedAt)';
}


}

/// @nodoc
abstract mixin class _$MedicineCopyWith<$Res> implements $MedicineCopyWith<$Res> {
  factory _$MedicineCopyWith(_Medicine value, $Res Function(_Medicine) _then) = __$MedicineCopyWithImpl;
@override @useResult
$Res call({
 int id, String name, GenericRef generic, ManufacturerRef manufacturer, CategoryRef? category, String dosageForm, String strength, String? packSize, String? description, String? pricePkr, bool isActive, MedicineSourceRef? source, String? sourceUrl, String? sourceRecordId, bool? verified, String? verifiedAt, String? verifiedBy, String? lastSyncedAt
});


@override $GenericRefCopyWith<$Res> get generic;@override $ManufacturerRefCopyWith<$Res> get manufacturer;@override $CategoryRefCopyWith<$Res>? get category;@override $MedicineSourceRefCopyWith<$Res>? get source;

}
/// @nodoc
class __$MedicineCopyWithImpl<$Res>
    implements _$MedicineCopyWith<$Res> {
  __$MedicineCopyWithImpl(this._self, this._then);

  final _Medicine _self;
  final $Res Function(_Medicine) _then;

/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,Object? generic = null,Object? manufacturer = null,Object? category = freezed,Object? dosageForm = null,Object? strength = null,Object? packSize = freezed,Object? description = freezed,Object? pricePkr = freezed,Object? isActive = null,Object? source = freezed,Object? sourceUrl = freezed,Object? sourceRecordId = freezed,Object? verified = freezed,Object? verifiedAt = freezed,Object? verifiedBy = freezed,Object? lastSyncedAt = freezed,}) {
  return _then(_Medicine(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,generic: null == generic ? _self.generic : generic // ignore: cast_nullable_to_non_nullable
as GenericRef,manufacturer: null == manufacturer ? _self.manufacturer : manufacturer // ignore: cast_nullable_to_non_nullable
as ManufacturerRef,category: freezed == category ? _self.category : category // ignore: cast_nullable_to_non_nullable
as CategoryRef?,dosageForm: null == dosageForm ? _self.dosageForm : dosageForm // ignore: cast_nullable_to_non_nullable
as String,strength: null == strength ? _self.strength : strength // ignore: cast_nullable_to_non_nullable
as String,packSize: freezed == packSize ? _self.packSize : packSize // ignore: cast_nullable_to_non_nullable
as String?,description: freezed == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String?,pricePkr: freezed == pricePkr ? _self.pricePkr : pricePkr // ignore: cast_nullable_to_non_nullable
as String?,isActive: null == isActive ? _self.isActive : isActive // ignore: cast_nullable_to_non_nullable
as bool,source: freezed == source ? _self.source : source // ignore: cast_nullable_to_non_nullable
as MedicineSourceRef?,sourceUrl: freezed == sourceUrl ? _self.sourceUrl : sourceUrl // ignore: cast_nullable_to_non_nullable
as String?,sourceRecordId: freezed == sourceRecordId ? _self.sourceRecordId : sourceRecordId // ignore: cast_nullable_to_non_nullable
as String?,verified: freezed == verified ? _self.verified : verified // ignore: cast_nullable_to_non_nullable
as bool?,verifiedAt: freezed == verifiedAt ? _self.verifiedAt : verifiedAt // ignore: cast_nullable_to_non_nullable
as String?,verifiedBy: freezed == verifiedBy ? _self.verifiedBy : verifiedBy // ignore: cast_nullable_to_non_nullable
as String?,lastSyncedAt: freezed == lastSyncedAt ? _self.lastSyncedAt : lastSyncedAt // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$GenericRefCopyWith<$Res> get generic {
  
  return $GenericRefCopyWith<$Res>(_self.generic, (value) {
    return _then(_self.copyWith(generic: value));
  });
}/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ManufacturerRefCopyWith<$Res> get manufacturer {
  
  return $ManufacturerRefCopyWith<$Res>(_self.manufacturer, (value) {
    return _then(_self.copyWith(manufacturer: value));
  });
}/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$CategoryRefCopyWith<$Res>? get category {
    if (_self.category == null) {
    return null;
  }

  return $CategoryRefCopyWith<$Res>(_self.category!, (value) {
    return _then(_self.copyWith(category: value));
  });
}/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$MedicineSourceRefCopyWith<$Res>? get source {
    if (_self.source == null) {
    return null;
  }

  return $MedicineSourceRefCopyWith<$Res>(_self.source!, (value) {
    return _then(_self.copyWith(source: value));
  });
}
}


/// @nodoc
mixin _$GenericRef {

 int get id; String get name;
/// Create a copy of GenericRef
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$GenericRefCopyWith<GenericRef> get copyWith => _$GenericRefCopyWithImpl<GenericRef>(this as GenericRef, _$identity);

  /// Serializes this GenericRef to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as GenericRef;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is GenericRef&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as GenericRef;
  return Object.hash(runtimeType,_this.id,_this.name);
}

@override
String toString() {
  final _this = this as GenericRef;
  return 'GenericRef(id: ${_this.id}, name: ${_this.name})';
}


}

/// @nodoc
abstract mixin class $GenericRefCopyWith<$Res>  {
  factory $GenericRefCopyWith(GenericRef value, $Res Function(GenericRef) _then) = _$GenericRefCopyWithImpl;
@useResult
$Res call({
 int id, String name
});




}
/// @nodoc
class _$GenericRefCopyWithImpl<$Res>
    implements $GenericRefCopyWith<$Res> {
  _$GenericRefCopyWithImpl(this._self, this._then);

  final GenericRef _self;
  final $Res Function(GenericRef) _then;

/// Create a copy of GenericRef
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,}) {
  return _then(GenericRef(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [GenericRef].
extension GenericRefPatterns on GenericRef {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _GenericRef value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _GenericRef() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _GenericRef value)  $default,){
final _that = this;
switch (_that) {
case _GenericRef():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _GenericRef value)?  $default,){
final _that = this;
switch (_that) {
case _GenericRef() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String name)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _GenericRef() when $default != null:
return $default(_that.id,_that.name);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String name)  $default,) {final _that = this;
switch (_that) {
case _GenericRef():
return $default(_that.id,_that.name);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String name)?  $default,) {final _that = this;
switch (_that) {
case _GenericRef() when $default != null:
return $default(_that.id,_that.name);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _GenericRef implements GenericRef {
  const _GenericRef({required this.id, required this.name});
  factory _GenericRef.fromJson(Map<String, dynamic> json) => _$GenericRefFromJson(json);

@override final  int id;
@override final  String name;

/// Create a copy of GenericRef
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$GenericRefCopyWith<_GenericRef> get copyWith => __$GenericRefCopyWithImpl<_GenericRef>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$GenericRefToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _GenericRef&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,name);
}

@override
String toString() {
    return 'GenericRef(id: $id, name: $name)';
}


}

/// @nodoc
abstract mixin class _$GenericRefCopyWith<$Res> implements $GenericRefCopyWith<$Res> {
  factory _$GenericRefCopyWith(_GenericRef value, $Res Function(_GenericRef) _then) = __$GenericRefCopyWithImpl;
@override @useResult
$Res call({
 int id, String name
});




}
/// @nodoc
class __$GenericRefCopyWithImpl<$Res>
    implements _$GenericRefCopyWith<$Res> {
  __$GenericRefCopyWithImpl(this._self, this._then);

  final _GenericRef _self;
  final $Res Function(_GenericRef) _then;

/// Create a copy of GenericRef
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,}) {
  return _then(_GenericRef(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}


/// @nodoc
mixin _$ManufacturerRef {

 int get id; String get name; String? get country;
/// Create a copy of ManufacturerRef
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ManufacturerRefCopyWith<ManufacturerRef> get copyWith => _$ManufacturerRefCopyWithImpl<ManufacturerRef>(this as ManufacturerRef, _$identity);

  /// Serializes this ManufacturerRef to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as ManufacturerRef;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ManufacturerRef&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.country, _this.country) || other.country == _this.country));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as ManufacturerRef;
  return Object.hash(runtimeType,_this.id,_this.name,_this.country);
}

@override
String toString() {
  final _this = this as ManufacturerRef;
  return 'ManufacturerRef(id: ${_this.id}, name: ${_this.name}, country: ${_this.country})';
}


}

/// @nodoc
abstract mixin class $ManufacturerRefCopyWith<$Res>  {
  factory $ManufacturerRefCopyWith(ManufacturerRef value, $Res Function(ManufacturerRef) _then) = _$ManufacturerRefCopyWithImpl;
@useResult
$Res call({
 int id, String name, String? country
});




}
/// @nodoc
class _$ManufacturerRefCopyWithImpl<$Res>
    implements $ManufacturerRefCopyWith<$Res> {
  _$ManufacturerRefCopyWithImpl(this._self, this._then);

  final ManufacturerRef _self;
  final $Res Function(ManufacturerRef) _then;

/// Create a copy of ManufacturerRef
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,Object? country = freezed,}) {
  return _then(ManufacturerRef(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,country: freezed == country ? _self.country : country // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [ManufacturerRef].
extension ManufacturerRefPatterns on ManufacturerRef {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ManufacturerRef value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ManufacturerRef() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ManufacturerRef value)  $default,){
final _that = this;
switch (_that) {
case _ManufacturerRef():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ManufacturerRef value)?  $default,){
final _that = this;
switch (_that) {
case _ManufacturerRef() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String name,  String? country)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ManufacturerRef() when $default != null:
return $default(_that.id,_that.name,_that.country);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String name,  String? country)  $default,) {final _that = this;
switch (_that) {
case _ManufacturerRef():
return $default(_that.id,_that.name,_that.country);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String name,  String? country)?  $default,) {final _that = this;
switch (_that) {
case _ManufacturerRef() when $default != null:
return $default(_that.id,_that.name,_that.country);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _ManufacturerRef implements ManufacturerRef {
  const _ManufacturerRef({required this.id, required this.name, this.country});
  factory _ManufacturerRef.fromJson(Map<String, dynamic> json) => _$ManufacturerRefFromJson(json);

@override final  int id;
@override final  String name;
@override final  String? country;

/// Create a copy of ManufacturerRef
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ManufacturerRefCopyWith<_ManufacturerRef> get copyWith => __$ManufacturerRefCopyWithImpl<_ManufacturerRef>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ManufacturerRefToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ManufacturerRef&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name)&&(identical(other.country, country) || other.country == country));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,name,country);
}

@override
String toString() {
    return 'ManufacturerRef(id: $id, name: $name, country: $country)';
}


}

/// @nodoc
abstract mixin class _$ManufacturerRefCopyWith<$Res> implements $ManufacturerRefCopyWith<$Res> {
  factory _$ManufacturerRefCopyWith(_ManufacturerRef value, $Res Function(_ManufacturerRef) _then) = __$ManufacturerRefCopyWithImpl;
@override @useResult
$Res call({
 int id, String name, String? country
});




}
/// @nodoc
class __$ManufacturerRefCopyWithImpl<$Res>
    implements _$ManufacturerRefCopyWith<$Res> {
  __$ManufacturerRefCopyWithImpl(this._self, this._then);

  final _ManufacturerRef _self;
  final $Res Function(_ManufacturerRef) _then;

/// Create a copy of ManufacturerRef
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,Object? country = freezed,}) {
  return _then(_ManufacturerRef(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,country: freezed == country ? _self.country : country // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$CategoryRef {

 int get id; String get name;
/// Create a copy of CategoryRef
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$CategoryRefCopyWith<CategoryRef> get copyWith => _$CategoryRefCopyWithImpl<CategoryRef>(this as CategoryRef, _$identity);

  /// Serializes this CategoryRef to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as CategoryRef;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is CategoryRef&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as CategoryRef;
  return Object.hash(runtimeType,_this.id,_this.name);
}

@override
String toString() {
  final _this = this as CategoryRef;
  return 'CategoryRef(id: ${_this.id}, name: ${_this.name})';
}


}

/// @nodoc
abstract mixin class $CategoryRefCopyWith<$Res>  {
  factory $CategoryRefCopyWith(CategoryRef value, $Res Function(CategoryRef) _then) = _$CategoryRefCopyWithImpl;
@useResult
$Res call({
 int id, String name
});




}
/// @nodoc
class _$CategoryRefCopyWithImpl<$Res>
    implements $CategoryRefCopyWith<$Res> {
  _$CategoryRefCopyWithImpl(this._self, this._then);

  final CategoryRef _self;
  final $Res Function(CategoryRef) _then;

/// Create a copy of CategoryRef
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,}) {
  return _then(CategoryRef(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [CategoryRef].
extension CategoryRefPatterns on CategoryRef {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _CategoryRef value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _CategoryRef() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _CategoryRef value)  $default,){
final _that = this;
switch (_that) {
case _CategoryRef():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _CategoryRef value)?  $default,){
final _that = this;
switch (_that) {
case _CategoryRef() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String name)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _CategoryRef() when $default != null:
return $default(_that.id,_that.name);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String name)  $default,) {final _that = this;
switch (_that) {
case _CategoryRef():
return $default(_that.id,_that.name);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String name)?  $default,) {final _that = this;
switch (_that) {
case _CategoryRef() when $default != null:
return $default(_that.id,_that.name);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _CategoryRef implements CategoryRef {
  const _CategoryRef({required this.id, required this.name});
  factory _CategoryRef.fromJson(Map<String, dynamic> json) => _$CategoryRefFromJson(json);

@override final  int id;
@override final  String name;

/// Create a copy of CategoryRef
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$CategoryRefCopyWith<_CategoryRef> get copyWith => __$CategoryRefCopyWithImpl<_CategoryRef>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$CategoryRefToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _CategoryRef&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,name);
}

@override
String toString() {
    return 'CategoryRef(id: $id, name: $name)';
}


}

/// @nodoc
abstract mixin class _$CategoryRefCopyWith<$Res> implements $CategoryRefCopyWith<$Res> {
  factory _$CategoryRefCopyWith(_CategoryRef value, $Res Function(_CategoryRef) _then) = __$CategoryRefCopyWithImpl;
@override @useResult
$Res call({
 int id, String name
});




}
/// @nodoc
class __$CategoryRefCopyWithImpl<$Res>
    implements _$CategoryRefCopyWith<$Res> {
  __$CategoryRefCopyWithImpl(this._self, this._then);

  final _CategoryRef _self;
  final $Res Function(_CategoryRef) _then;

/// Create a copy of CategoryRef
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,}) {
  return _then(_CategoryRef(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}


/// @nodoc
mixin _$MedicineSourceRef {

 int get id; String get code; String get name; String? get homepageUrl;
/// Create a copy of MedicineSourceRef
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$MedicineSourceRefCopyWith<MedicineSourceRef> get copyWith => _$MedicineSourceRefCopyWithImpl<MedicineSourceRef>(this as MedicineSourceRef, _$identity);

  /// Serializes this MedicineSourceRef to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as MedicineSourceRef;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is MedicineSourceRef&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.code, _this.code) || other.code == _this.code)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.homepageUrl, _this.homepageUrl) || other.homepageUrl == _this.homepageUrl));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as MedicineSourceRef;
  return Object.hash(runtimeType,_this.id,_this.code,_this.name,_this.homepageUrl);
}

@override
String toString() {
  final _this = this as MedicineSourceRef;
  return 'MedicineSourceRef(id: ${_this.id}, code: ${_this.code}, name: ${_this.name}, homepageUrl: ${_this.homepageUrl})';
}


}

/// @nodoc
abstract mixin class $MedicineSourceRefCopyWith<$Res>  {
  factory $MedicineSourceRefCopyWith(MedicineSourceRef value, $Res Function(MedicineSourceRef) _then) = _$MedicineSourceRefCopyWithImpl;
@useResult
$Res call({
 int id, String code, String name, String? homepageUrl
});




}
/// @nodoc
class _$MedicineSourceRefCopyWithImpl<$Res>
    implements $MedicineSourceRefCopyWith<$Res> {
  _$MedicineSourceRefCopyWithImpl(this._self, this._then);

  final MedicineSourceRef _self;
  final $Res Function(MedicineSourceRef) _then;

/// Create a copy of MedicineSourceRef
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? code = null,Object? name = null,Object? homepageUrl = freezed,}) {
  return _then(MedicineSourceRef(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,code: null == code ? _self.code : code // ignore: cast_nullable_to_non_nullable
as String,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,homepageUrl: freezed == homepageUrl ? _self.homepageUrl : homepageUrl // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [MedicineSourceRef].
extension MedicineSourceRefPatterns on MedicineSourceRef {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _MedicineSourceRef value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _MedicineSourceRef() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _MedicineSourceRef value)  $default,){
final _that = this;
switch (_that) {
case _MedicineSourceRef():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _MedicineSourceRef value)?  $default,){
final _that = this;
switch (_that) {
case _MedicineSourceRef() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String code,  String name,  String? homepageUrl)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _MedicineSourceRef() when $default != null:
return $default(_that.id,_that.code,_that.name,_that.homepageUrl);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String code,  String name,  String? homepageUrl)  $default,) {final _that = this;
switch (_that) {
case _MedicineSourceRef():
return $default(_that.id,_that.code,_that.name,_that.homepageUrl);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String code,  String name,  String? homepageUrl)?  $default,) {final _that = this;
switch (_that) {
case _MedicineSourceRef() when $default != null:
return $default(_that.id,_that.code,_that.name,_that.homepageUrl);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _MedicineSourceRef implements MedicineSourceRef {
  const _MedicineSourceRef({required this.id, required this.code, required this.name, this.homepageUrl});
  factory _MedicineSourceRef.fromJson(Map<String, dynamic> json) => _$MedicineSourceRefFromJson(json);

@override final  int id;
@override final  String code;
@override final  String name;
@override final  String? homepageUrl;

/// Create a copy of MedicineSourceRef
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$MedicineSourceRefCopyWith<_MedicineSourceRef> get copyWith => __$MedicineSourceRefCopyWithImpl<_MedicineSourceRef>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$MedicineSourceRefToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _MedicineSourceRef&&(identical(other.id, id) || other.id == id)&&(identical(other.code, code) || other.code == code)&&(identical(other.name, name) || other.name == name)&&(identical(other.homepageUrl, homepageUrl) || other.homepageUrl == homepageUrl));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,code,name,homepageUrl);
}

@override
String toString() {
    return 'MedicineSourceRef(id: $id, code: $code, name: $name, homepageUrl: $homepageUrl)';
}


}

/// @nodoc
abstract mixin class _$MedicineSourceRefCopyWith<$Res> implements $MedicineSourceRefCopyWith<$Res> {
  factory _$MedicineSourceRefCopyWith(_MedicineSourceRef value, $Res Function(_MedicineSourceRef) _then) = __$MedicineSourceRefCopyWithImpl;
@override @useResult
$Res call({
 int id, String code, String name, String? homepageUrl
});




}
/// @nodoc
class __$MedicineSourceRefCopyWithImpl<$Res>
    implements _$MedicineSourceRefCopyWith<$Res> {
  __$MedicineSourceRefCopyWithImpl(this._self, this._then);

  final _MedicineSourceRef _self;
  final $Res Function(_MedicineSourceRef) _then;

/// Create a copy of MedicineSourceRef
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? code = null,Object? name = null,Object? homepageUrl = freezed,}) {
  return _then(_MedicineSourceRef(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,code: null == code ? _self.code : code // ignore: cast_nullable_to_non_nullable
as String,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,homepageUrl: freezed == homepageUrl ? _self.homepageUrl : homepageUrl // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}

// dart format on
