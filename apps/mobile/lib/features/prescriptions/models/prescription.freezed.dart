// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'prescription.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$Prescription {

 int get id;@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) PrescriptionStatus get status; String? get city; String? get notes; int? get imageWidth; int? get imageHeight; int get transcriptionCount; bool get hasVerifiedReading; DateTime get createdAt;
/// Create a copy of Prescription
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PrescriptionCopyWith<Prescription> get copyWith => _$PrescriptionCopyWithImpl<Prescription>(this as Prescription, _$identity);

  /// Serializes this Prescription to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as Prescription;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Prescription&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.city, _this.city) || other.city == _this.city)&&(identical(other.notes, _this.notes) || other.notes == _this.notes)&&(identical(other.imageWidth, _this.imageWidth) || other.imageWidth == _this.imageWidth)&&(identical(other.imageHeight, _this.imageHeight) || other.imageHeight == _this.imageHeight)&&(identical(other.transcriptionCount, _this.transcriptionCount) || other.transcriptionCount == _this.transcriptionCount)&&(identical(other.hasVerifiedReading, _this.hasVerifiedReading) || other.hasVerifiedReading == _this.hasVerifiedReading)&&(identical(other.createdAt, _this.createdAt) || other.createdAt == _this.createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as Prescription;
  return Object.hash(runtimeType,_this.id,_this.status,_this.city,_this.notes,_this.imageWidth,_this.imageHeight,_this.transcriptionCount,_this.hasVerifiedReading,_this.createdAt);
}

@override
String toString() {
  final _this = this as Prescription;
  return 'Prescription(id: ${_this.id}, status: ${_this.status}, city: ${_this.city}, notes: ${_this.notes}, imageWidth: ${_this.imageWidth}, imageHeight: ${_this.imageHeight}, transcriptionCount: ${_this.transcriptionCount}, hasVerifiedReading: ${_this.hasVerifiedReading}, createdAt: ${_this.createdAt})';
}


}

/// @nodoc
abstract mixin class $PrescriptionCopyWith<$Res>  {
  factory $PrescriptionCopyWith(Prescription value, $Res Function(Prescription) _then) = _$PrescriptionCopyWithImpl;
@useResult
$Res call({
 int id,@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) PrescriptionStatus status, String? city, String? notes, int? imageWidth, int? imageHeight, int transcriptionCount, bool hasVerifiedReading, DateTime createdAt
});




}
/// @nodoc
class _$PrescriptionCopyWithImpl<$Res>
    implements $PrescriptionCopyWith<$Res> {
  _$PrescriptionCopyWithImpl(this._self, this._then);

  final Prescription _self;
  final $Res Function(Prescription) _then;

/// Create a copy of Prescription
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? status = null,Object? city = freezed,Object? notes = freezed,Object? imageWidth = freezed,Object? imageHeight = freezed,Object? transcriptionCount = null,Object? hasVerifiedReading = null,Object? createdAt = null,}) {
  return _then(Prescription(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as PrescriptionStatus,city: freezed == city ? _self.city : city // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,imageWidth: freezed == imageWidth ? _self.imageWidth : imageWidth // ignore: cast_nullable_to_non_nullable
as int?,imageHeight: freezed == imageHeight ? _self.imageHeight : imageHeight // ignore: cast_nullable_to_non_nullable
as int?,transcriptionCount: null == transcriptionCount ? _self.transcriptionCount : transcriptionCount // ignore: cast_nullable_to_non_nullable
as int,hasVerifiedReading: null == hasVerifiedReading ? _self.hasVerifiedReading : hasVerifiedReading // ignore: cast_nullable_to_non_nullable
as bool,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}

}


/// Adds pattern-matching-related methods to [Prescription].
extension PrescriptionPatterns on Prescription {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Prescription value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Prescription() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Prescription value)  $default,){
final _that = this;
switch (_that) {
case _Prescription():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Prescription value)?  $default,){
final _that = this;
switch (_that) {
case _Prescription() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown)  PrescriptionStatus status,  String? city,  String? notes,  int? imageWidth,  int? imageHeight,  int transcriptionCount,  bool hasVerifiedReading,  DateTime createdAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Prescription() when $default != null:
return $default(_that.id,_that.status,_that.city,_that.notes,_that.imageWidth,_that.imageHeight,_that.transcriptionCount,_that.hasVerifiedReading,_that.createdAt);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown)  PrescriptionStatus status,  String? city,  String? notes,  int? imageWidth,  int? imageHeight,  int transcriptionCount,  bool hasVerifiedReading,  DateTime createdAt)  $default,) {final _that = this;
switch (_that) {
case _Prescription():
return $default(_that.id,_that.status,_that.city,_that.notes,_that.imageWidth,_that.imageHeight,_that.transcriptionCount,_that.hasVerifiedReading,_that.createdAt);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown)  PrescriptionStatus status,  String? city,  String? notes,  int? imageWidth,  int? imageHeight,  int transcriptionCount,  bool hasVerifiedReading,  DateTime createdAt)?  $default,) {final _that = this;
switch (_that) {
case _Prescription() when $default != null:
return $default(_that.id,_that.status,_that.city,_that.notes,_that.imageWidth,_that.imageHeight,_that.transcriptionCount,_that.hasVerifiedReading,_that.createdAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _Prescription implements Prescription {
  const _Prescription({required this.id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown) required this.status, this.city, this.notes, this.imageWidth, this.imageHeight, required this.transcriptionCount, required this.hasVerifiedReading, required this.createdAt});
  factory _Prescription.fromJson(Map<String, dynamic> json) => _$PrescriptionFromJson(json);

@override final  int id;
@override@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) final  PrescriptionStatus status;
@override final  String? city;
@override final  String? notes;
@override final  int? imageWidth;
@override final  int? imageHeight;
@override final  int transcriptionCount;
@override final  bool hasVerifiedReading;
@override final  DateTime createdAt;

/// Create a copy of Prescription
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PrescriptionCopyWith<_Prescription> get copyWith => __$PrescriptionCopyWithImpl<_Prescription>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PrescriptionToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Prescription&&(identical(other.id, id) || other.id == id)&&(identical(other.status, status) || other.status == status)&&(identical(other.city, city) || other.city == city)&&(identical(other.notes, notes) || other.notes == notes)&&(identical(other.imageWidth, imageWidth) || other.imageWidth == imageWidth)&&(identical(other.imageHeight, imageHeight) || other.imageHeight == imageHeight)&&(identical(other.transcriptionCount, transcriptionCount) || other.transcriptionCount == transcriptionCount)&&(identical(other.hasVerifiedReading, hasVerifiedReading) || other.hasVerifiedReading == hasVerifiedReading)&&(identical(other.createdAt, createdAt) || other.createdAt == createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,status,city,notes,imageWidth,imageHeight,transcriptionCount,hasVerifiedReading,createdAt);
}

@override
String toString() {
    return 'Prescription(id: $id, status: $status, city: $city, notes: $notes, imageWidth: $imageWidth, imageHeight: $imageHeight, transcriptionCount: $transcriptionCount, hasVerifiedReading: $hasVerifiedReading, createdAt: $createdAt)';
}


}

/// @nodoc
abstract mixin class _$PrescriptionCopyWith<$Res> implements $PrescriptionCopyWith<$Res> {
  factory _$PrescriptionCopyWith(_Prescription value, $Res Function(_Prescription) _then) = __$PrescriptionCopyWithImpl;
@override @useResult
$Res call({
 int id,@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) PrescriptionStatus status, String? city, String? notes, int? imageWidth, int? imageHeight, int transcriptionCount, bool hasVerifiedReading, DateTime createdAt
});




}
/// @nodoc
class __$PrescriptionCopyWithImpl<$Res>
    implements _$PrescriptionCopyWith<$Res> {
  __$PrescriptionCopyWithImpl(this._self, this._then);

  final _Prescription _self;
  final $Res Function(_Prescription) _then;

/// Create a copy of Prescription
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? status = null,Object? city = freezed,Object? notes = freezed,Object? imageWidth = freezed,Object? imageHeight = freezed,Object? transcriptionCount = null,Object? hasVerifiedReading = null,Object? createdAt = null,}) {
  return _then(_Prescription(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as PrescriptionStatus,city: freezed == city ? _self.city : city // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,imageWidth: freezed == imageWidth ? _self.imageWidth : imageWidth // ignore: cast_nullable_to_non_nullable
as int?,imageHeight: freezed == imageHeight ? _self.imageHeight : imageHeight // ignore: cast_nullable_to_non_nullable
as int?,transcriptionCount: null == transcriptionCount ? _self.transcriptionCount : transcriptionCount // ignore: cast_nullable_to_non_nullable
as int,hasVerifiedReading: null == hasVerifiedReading ? _self.hasVerifiedReading : hasVerifiedReading // ignore: cast_nullable_to_non_nullable
as bool,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}


}


/// @nodoc
mixin _$PaginatedPrescriptions {

 List<Prescription> get items; int get total; int get limit; int get offset; bool get hasMore; String get disclaimer;
/// Create a copy of PaginatedPrescriptions
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PaginatedPrescriptionsCopyWith<PaginatedPrescriptions> get copyWith => _$PaginatedPrescriptionsCopyWithImpl<PaginatedPrescriptions>(this as PaginatedPrescriptions, _$identity);

  /// Serializes this PaginatedPrescriptions to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PaginatedPrescriptions;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PaginatedPrescriptions&&const DeepCollectionEquality().equals(other.items, _this.items)&&(identical(other.total, _this.total) || other.total == _this.total)&&(identical(other.limit, _this.limit) || other.limit == _this.limit)&&(identical(other.offset, _this.offset) || other.offset == _this.offset)&&(identical(other.hasMore, _this.hasMore) || other.hasMore == _this.hasMore)&&(identical(other.disclaimer, _this.disclaimer) || other.disclaimer == _this.disclaimer));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PaginatedPrescriptions;
  return Object.hash(runtimeType,const DeepCollectionEquality().hash(_this.items),_this.total,_this.limit,_this.offset,_this.hasMore,_this.disclaimer);
}

@override
String toString() {
  final _this = this as PaginatedPrescriptions;
  return 'PaginatedPrescriptions(items: ${_this.items}, total: ${_this.total}, limit: ${_this.limit}, offset: ${_this.offset}, hasMore: ${_this.hasMore}, disclaimer: ${_this.disclaimer})';
}


}

/// @nodoc
abstract mixin class $PaginatedPrescriptionsCopyWith<$Res>  {
  factory $PaginatedPrescriptionsCopyWith(PaginatedPrescriptions value, $Res Function(PaginatedPrescriptions) _then) = _$PaginatedPrescriptionsCopyWithImpl;
@useResult
$Res call({
 List<Prescription> items, int total, int limit, int offset, bool hasMore, String disclaimer
});




}
/// @nodoc
class _$PaginatedPrescriptionsCopyWithImpl<$Res>
    implements $PaginatedPrescriptionsCopyWith<$Res> {
  _$PaginatedPrescriptionsCopyWithImpl(this._self, this._then);

  final PaginatedPrescriptions _self;
  final $Res Function(PaginatedPrescriptions) _then;

/// Create a copy of PaginatedPrescriptions
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? items = null,Object? total = null,Object? limit = null,Object? offset = null,Object? hasMore = null,Object? disclaimer = null,}) {
  return _then(PaginatedPrescriptions(
items: null == items ? _self.items : items // ignore: cast_nullable_to_non_nullable
as List<Prescription>,total: null == total ? _self.total : total // ignore: cast_nullable_to_non_nullable
as int,limit: null == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int,offset: null == offset ? _self.offset : offset // ignore: cast_nullable_to_non_nullable
as int,hasMore: null == hasMore ? _self.hasMore : hasMore // ignore: cast_nullable_to_non_nullable
as bool,disclaimer: null == disclaimer ? _self.disclaimer : disclaimer // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [PaginatedPrescriptions].
extension PaginatedPrescriptionsPatterns on PaginatedPrescriptions {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PaginatedPrescriptions value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PaginatedPrescriptions() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PaginatedPrescriptions value)  $default,){
final _that = this;
switch (_that) {
case _PaginatedPrescriptions():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PaginatedPrescriptions value)?  $default,){
final _that = this;
switch (_that) {
case _PaginatedPrescriptions() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( List<Prescription> items,  int total,  int limit,  int offset,  bool hasMore,  String disclaimer)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PaginatedPrescriptions() when $default != null:
return $default(_that.items,_that.total,_that.limit,_that.offset,_that.hasMore,_that.disclaimer);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( List<Prescription> items,  int total,  int limit,  int offset,  bool hasMore,  String disclaimer)  $default,) {final _that = this;
switch (_that) {
case _PaginatedPrescriptions():
return $default(_that.items,_that.total,_that.limit,_that.offset,_that.hasMore,_that.disclaimer);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( List<Prescription> items,  int total,  int limit,  int offset,  bool hasMore,  String disclaimer)?  $default,) {final _that = this;
switch (_that) {
case _PaginatedPrescriptions() when $default != null:
return $default(_that.items,_that.total,_that.limit,_that.offset,_that.hasMore,_that.disclaimer);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _PaginatedPrescriptions implements PaginatedPrescriptions {
  const _PaginatedPrescriptions({required  List<Prescription> items, required this.total, required this.limit, required this.offset, required this.hasMore, required this.disclaimer}): _items = items;
  factory _PaginatedPrescriptions.fromJson(Map<String, dynamic> json) => _$PaginatedPrescriptionsFromJson(json);

 final  List<Prescription> _items;
@override List<Prescription> get items {
  if (_items is EqualUnmodifiableListView) return _items;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_items);
}

@override final  int total;
@override final  int limit;
@override final  int offset;
@override final  bool hasMore;
@override final  String disclaimer;

/// Create a copy of PaginatedPrescriptions
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PaginatedPrescriptionsCopyWith<_PaginatedPrescriptions> get copyWith => __$PaginatedPrescriptionsCopyWithImpl<_PaginatedPrescriptions>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PaginatedPrescriptionsToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PaginatedPrescriptions&&const DeepCollectionEquality().equals(other.items, _items)&&(identical(other.total, total) || other.total == total)&&(identical(other.limit, limit) || other.limit == limit)&&(identical(other.offset, offset) || other.offset == offset)&&(identical(other.hasMore, hasMore) || other.hasMore == hasMore)&&(identical(other.disclaimer, disclaimer) || other.disclaimer == disclaimer));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,const DeepCollectionEquality().hash(_items),total,limit,offset,hasMore,disclaimer);
}

@override
String toString() {
    return 'PaginatedPrescriptions(items: $items, total: $total, limit: $limit, offset: $offset, hasMore: $hasMore, disclaimer: $disclaimer)';
}


}

/// @nodoc
abstract mixin class _$PaginatedPrescriptionsCopyWith<$Res> implements $PaginatedPrescriptionsCopyWith<$Res> {
  factory _$PaginatedPrescriptionsCopyWith(_PaginatedPrescriptions value, $Res Function(_PaginatedPrescriptions) _then) = __$PaginatedPrescriptionsCopyWithImpl;
@override @useResult
$Res call({
 List<Prescription> items, int total, int limit, int offset, bool hasMore, String disclaimer
});




}
/// @nodoc
class __$PaginatedPrescriptionsCopyWithImpl<$Res>
    implements _$PaginatedPrescriptionsCopyWith<$Res> {
  __$PaginatedPrescriptionsCopyWithImpl(this._self, this._then);

  final _PaginatedPrescriptions _self;
  final $Res Function(_PaginatedPrescriptions) _then;

/// Create a copy of PaginatedPrescriptions
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? items = null,Object? total = null,Object? limit = null,Object? offset = null,Object? hasMore = null,Object? disclaimer = null,}) {
  return _then(_PaginatedPrescriptions(
items: null == items ? _self._items : items // ignore: cast_nullable_to_non_nullable
as List<Prescription>,total: null == total ? _self.total : total // ignore: cast_nullable_to_non_nullable
as int,limit: null == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int,offset: null == offset ? _self.offset : offset // ignore: cast_nullable_to_non_nullable
as int,hasMore: null == hasMore ? _self.hasMore : hasMore // ignore: cast_nullable_to_non_nullable
as bool,disclaimer: null == disclaimer ? _self.disclaimer : disclaimer // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}


/// @nodoc
mixin _$CreatedPrescription {

 int get id;@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) PrescriptionStatus get status; String get disclaimer; DateTime get createdAt;
/// Create a copy of CreatedPrescription
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$CreatedPrescriptionCopyWith<CreatedPrescription> get copyWith => _$CreatedPrescriptionCopyWithImpl<CreatedPrescription>(this as CreatedPrescription, _$identity);

  /// Serializes this CreatedPrescription to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as CreatedPrescription;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is CreatedPrescription&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.disclaimer, _this.disclaimer) || other.disclaimer == _this.disclaimer)&&(identical(other.createdAt, _this.createdAt) || other.createdAt == _this.createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as CreatedPrescription;
  return Object.hash(runtimeType,_this.id,_this.status,_this.disclaimer,_this.createdAt);
}

@override
String toString() {
  final _this = this as CreatedPrescription;
  return 'CreatedPrescription(id: ${_this.id}, status: ${_this.status}, disclaimer: ${_this.disclaimer}, createdAt: ${_this.createdAt})';
}


}

/// @nodoc
abstract mixin class $CreatedPrescriptionCopyWith<$Res>  {
  factory $CreatedPrescriptionCopyWith(CreatedPrescription value, $Res Function(CreatedPrescription) _then) = _$CreatedPrescriptionCopyWithImpl;
@useResult
$Res call({
 int id,@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) PrescriptionStatus status, String disclaimer, DateTime createdAt
});




}
/// @nodoc
class _$CreatedPrescriptionCopyWithImpl<$Res>
    implements $CreatedPrescriptionCopyWith<$Res> {
  _$CreatedPrescriptionCopyWithImpl(this._self, this._then);

  final CreatedPrescription _self;
  final $Res Function(CreatedPrescription) _then;

/// Create a copy of CreatedPrescription
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? status = null,Object? disclaimer = null,Object? createdAt = null,}) {
  return _then(CreatedPrescription(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as PrescriptionStatus,disclaimer: null == disclaimer ? _self.disclaimer : disclaimer // ignore: cast_nullable_to_non_nullable
as String,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}

}


/// Adds pattern-matching-related methods to [CreatedPrescription].
extension CreatedPrescriptionPatterns on CreatedPrescription {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _CreatedPrescription value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _CreatedPrescription() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _CreatedPrescription value)  $default,){
final _that = this;
switch (_that) {
case _CreatedPrescription():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _CreatedPrescription value)?  $default,){
final _that = this;
switch (_that) {
case _CreatedPrescription() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown)  PrescriptionStatus status,  String disclaimer,  DateTime createdAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _CreatedPrescription() when $default != null:
return $default(_that.id,_that.status,_that.disclaimer,_that.createdAt);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown)  PrescriptionStatus status,  String disclaimer,  DateTime createdAt)  $default,) {final _that = this;
switch (_that) {
case _CreatedPrescription():
return $default(_that.id,_that.status,_that.disclaimer,_that.createdAt);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown)  PrescriptionStatus status,  String disclaimer,  DateTime createdAt)?  $default,) {final _that = this;
switch (_that) {
case _CreatedPrescription() when $default != null:
return $default(_that.id,_that.status,_that.disclaimer,_that.createdAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _CreatedPrescription implements CreatedPrescription {
  const _CreatedPrescription({required this.id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown) required this.status, required this.disclaimer, required this.createdAt});
  factory _CreatedPrescription.fromJson(Map<String, dynamic> json) => _$CreatedPrescriptionFromJson(json);

@override final  int id;
@override@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) final  PrescriptionStatus status;
@override final  String disclaimer;
@override final  DateTime createdAt;

/// Create a copy of CreatedPrescription
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$CreatedPrescriptionCopyWith<_CreatedPrescription> get copyWith => __$CreatedPrescriptionCopyWithImpl<_CreatedPrescription>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$CreatedPrescriptionToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _CreatedPrescription&&(identical(other.id, id) || other.id == id)&&(identical(other.status, status) || other.status == status)&&(identical(other.disclaimer, disclaimer) || other.disclaimer == disclaimer)&&(identical(other.createdAt, createdAt) || other.createdAt == createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,status,disclaimer,createdAt);
}

@override
String toString() {
    return 'CreatedPrescription(id: $id, status: $status, disclaimer: $disclaimer, createdAt: $createdAt)';
}


}

/// @nodoc
abstract mixin class _$CreatedPrescriptionCopyWith<$Res> implements $CreatedPrescriptionCopyWith<$Res> {
  factory _$CreatedPrescriptionCopyWith(_CreatedPrescription value, $Res Function(_CreatedPrescription) _then) = __$CreatedPrescriptionCopyWithImpl;
@override @useResult
$Res call({
 int id,@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) PrescriptionStatus status, String disclaimer, DateTime createdAt
});




}
/// @nodoc
class __$CreatedPrescriptionCopyWithImpl<$Res>
    implements _$CreatedPrescriptionCopyWith<$Res> {
  __$CreatedPrescriptionCopyWithImpl(this._self, this._then);

  final _CreatedPrescription _self;
  final $Res Function(_CreatedPrescription) _then;

/// Create a copy of CreatedPrescription
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? status = null,Object? disclaimer = null,Object? createdAt = null,}) {
  return _then(_CreatedPrescription(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as PrescriptionStatus,disclaimer: null == disclaimer ? _self.disclaimer : disclaimer // ignore: cast_nullable_to_non_nullable
as String,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}


}

// dart format on
