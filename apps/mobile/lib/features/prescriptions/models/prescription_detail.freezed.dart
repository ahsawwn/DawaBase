// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'prescription_detail.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$PrescriptionDetail {

 int get id;@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) PrescriptionStatus get status; String? get city; String? get notes;/// "Community reading only. NOT medical advice. ..." Shown on screen.
 String get disclaimer; int? get imageWidth; int? get imageHeight; int? get imageSizeBytes; PrescriptionTranscription? get verifiedTranscription; List<PrescriptionTranscription> get transcriptions;/// All readings, not just the five included.
 int get transcriptionCount; int get commentsCount;/// Whether this install uploaded it, and so may delete it.
 bool get isMine; DateTime get createdAt; DateTime get updatedAt;
/// Create a copy of PrescriptionDetail
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PrescriptionDetailCopyWith<PrescriptionDetail> get copyWith => _$PrescriptionDetailCopyWithImpl<PrescriptionDetail>(this as PrescriptionDetail, _$identity);

  /// Serializes this PrescriptionDetail to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PrescriptionDetail;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PrescriptionDetail&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.city, _this.city) || other.city == _this.city)&&(identical(other.notes, _this.notes) || other.notes == _this.notes)&&(identical(other.disclaimer, _this.disclaimer) || other.disclaimer == _this.disclaimer)&&(identical(other.imageWidth, _this.imageWidth) || other.imageWidth == _this.imageWidth)&&(identical(other.imageHeight, _this.imageHeight) || other.imageHeight == _this.imageHeight)&&(identical(other.imageSizeBytes, _this.imageSizeBytes) || other.imageSizeBytes == _this.imageSizeBytes)&&(identical(other.verifiedTranscription, _this.verifiedTranscription) || other.verifiedTranscription == _this.verifiedTranscription)&&const DeepCollectionEquality().equals(other.transcriptions, _this.transcriptions)&&(identical(other.transcriptionCount, _this.transcriptionCount) || other.transcriptionCount == _this.transcriptionCount)&&(identical(other.commentsCount, _this.commentsCount) || other.commentsCount == _this.commentsCount)&&(identical(other.isMine, _this.isMine) || other.isMine == _this.isMine)&&(identical(other.createdAt, _this.createdAt) || other.createdAt == _this.createdAt)&&(identical(other.updatedAt, _this.updatedAt) || other.updatedAt == _this.updatedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PrescriptionDetail;
  return Object.hash(runtimeType,_this.id,_this.status,_this.city,_this.notes,_this.disclaimer,_this.imageWidth,_this.imageHeight,_this.imageSizeBytes,_this.verifiedTranscription,const DeepCollectionEquality().hash(_this.transcriptions),_this.transcriptionCount,_this.commentsCount,_this.isMine,_this.createdAt,_this.updatedAt);
}

@override
String toString() {
  final _this = this as PrescriptionDetail;
  return 'PrescriptionDetail(id: ${_this.id}, status: ${_this.status}, city: ${_this.city}, notes: ${_this.notes}, disclaimer: ${_this.disclaimer}, imageWidth: ${_this.imageWidth}, imageHeight: ${_this.imageHeight}, imageSizeBytes: ${_this.imageSizeBytes}, verifiedTranscription: ${_this.verifiedTranscription}, transcriptions: ${_this.transcriptions}, transcriptionCount: ${_this.transcriptionCount}, commentsCount: ${_this.commentsCount}, isMine: ${_this.isMine}, createdAt: ${_this.createdAt}, updatedAt: ${_this.updatedAt})';
}


}

/// @nodoc
abstract mixin class $PrescriptionDetailCopyWith<$Res>  {
  factory $PrescriptionDetailCopyWith(PrescriptionDetail value, $Res Function(PrescriptionDetail) _then) = _$PrescriptionDetailCopyWithImpl;
@useResult
$Res call({
 int id,@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) PrescriptionStatus status, String? city, String? notes, String disclaimer, int? imageWidth, int? imageHeight, int? imageSizeBytes, PrescriptionTranscription? verifiedTranscription, List<PrescriptionTranscription> transcriptions, int transcriptionCount, int commentsCount, bool isMine, DateTime createdAt, DateTime updatedAt
});


$PrescriptionTranscriptionCopyWith<$Res>? get verifiedTranscription;

}
/// @nodoc
class _$PrescriptionDetailCopyWithImpl<$Res>
    implements $PrescriptionDetailCopyWith<$Res> {
  _$PrescriptionDetailCopyWithImpl(this._self, this._then);

  final PrescriptionDetail _self;
  final $Res Function(PrescriptionDetail) _then;

/// Create a copy of PrescriptionDetail
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? status = null,Object? city = freezed,Object? notes = freezed,Object? disclaimer = null,Object? imageWidth = freezed,Object? imageHeight = freezed,Object? imageSizeBytes = freezed,Object? verifiedTranscription = freezed,Object? transcriptions = null,Object? transcriptionCount = null,Object? commentsCount = null,Object? isMine = null,Object? createdAt = null,Object? updatedAt = null,}) {
  return _then(PrescriptionDetail(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as PrescriptionStatus,city: freezed == city ? _self.city : city // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,disclaimer: null == disclaimer ? _self.disclaimer : disclaimer // ignore: cast_nullable_to_non_nullable
as String,imageWidth: freezed == imageWidth ? _self.imageWidth : imageWidth // ignore: cast_nullable_to_non_nullable
as int?,imageHeight: freezed == imageHeight ? _self.imageHeight : imageHeight // ignore: cast_nullable_to_non_nullable
as int?,imageSizeBytes: freezed == imageSizeBytes ? _self.imageSizeBytes : imageSizeBytes // ignore: cast_nullable_to_non_nullable
as int?,verifiedTranscription: freezed == verifiedTranscription ? _self.verifiedTranscription : verifiedTranscription // ignore: cast_nullable_to_non_nullable
as PrescriptionTranscription?,transcriptions: null == transcriptions ? _self.transcriptions : transcriptions // ignore: cast_nullable_to_non_nullable
as List<PrescriptionTranscription>,transcriptionCount: null == transcriptionCount ? _self.transcriptionCount : transcriptionCount // ignore: cast_nullable_to_non_nullable
as int,commentsCount: null == commentsCount ? _self.commentsCount : commentsCount // ignore: cast_nullable_to_non_nullable
as int,isMine: null == isMine ? _self.isMine : isMine // ignore: cast_nullable_to_non_nullable
as bool,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,updatedAt: null == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}
/// Create a copy of PrescriptionDetail
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$PrescriptionTranscriptionCopyWith<$Res>? get verifiedTranscription {
    if (_self.verifiedTranscription == null) {
    return null;
  }

  return $PrescriptionTranscriptionCopyWith<$Res>(_self.verifiedTranscription!, (value) {
    return _then(_self.copyWith(verifiedTranscription: value));
  });
}
}


/// Adds pattern-matching-related methods to [PrescriptionDetail].
extension PrescriptionDetailPatterns on PrescriptionDetail {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PrescriptionDetail value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PrescriptionDetail() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PrescriptionDetail value)  $default,){
final _that = this;
switch (_that) {
case _PrescriptionDetail():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PrescriptionDetail value)?  $default,){
final _that = this;
switch (_that) {
case _PrescriptionDetail() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown)  PrescriptionStatus status,  String? city,  String? notes,  String disclaimer,  int? imageWidth,  int? imageHeight,  int? imageSizeBytes,  PrescriptionTranscription? verifiedTranscription,  List<PrescriptionTranscription> transcriptions,  int transcriptionCount,  int commentsCount,  bool isMine,  DateTime createdAt,  DateTime updatedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PrescriptionDetail() when $default != null:
return $default(_that.id,_that.status,_that.city,_that.notes,_that.disclaimer,_that.imageWidth,_that.imageHeight,_that.imageSizeBytes,_that.verifiedTranscription,_that.transcriptions,_that.transcriptionCount,_that.commentsCount,_that.isMine,_that.createdAt,_that.updatedAt);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown)  PrescriptionStatus status,  String? city,  String? notes,  String disclaimer,  int? imageWidth,  int? imageHeight,  int? imageSizeBytes,  PrescriptionTranscription? verifiedTranscription,  List<PrescriptionTranscription> transcriptions,  int transcriptionCount,  int commentsCount,  bool isMine,  DateTime createdAt,  DateTime updatedAt)  $default,) {final _that = this;
switch (_that) {
case _PrescriptionDetail():
return $default(_that.id,_that.status,_that.city,_that.notes,_that.disclaimer,_that.imageWidth,_that.imageHeight,_that.imageSizeBytes,_that.verifiedTranscription,_that.transcriptions,_that.transcriptionCount,_that.commentsCount,_that.isMine,_that.createdAt,_that.updatedAt);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown)  PrescriptionStatus status,  String? city,  String? notes,  String disclaimer,  int? imageWidth,  int? imageHeight,  int? imageSizeBytes,  PrescriptionTranscription? verifiedTranscription,  List<PrescriptionTranscription> transcriptions,  int transcriptionCount,  int commentsCount,  bool isMine,  DateTime createdAt,  DateTime updatedAt)?  $default,) {final _that = this;
switch (_that) {
case _PrescriptionDetail() when $default != null:
return $default(_that.id,_that.status,_that.city,_that.notes,_that.disclaimer,_that.imageWidth,_that.imageHeight,_that.imageSizeBytes,_that.verifiedTranscription,_that.transcriptions,_that.transcriptionCount,_that.commentsCount,_that.isMine,_that.createdAt,_that.updatedAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _PrescriptionDetail implements PrescriptionDetail {
  const _PrescriptionDetail({required this.id, @JsonKey(unknownEnumValue: PrescriptionStatus.unknown) required this.status, this.city, this.notes, required this.disclaimer, this.imageWidth, this.imageHeight, this.imageSizeBytes, this.verifiedTranscription,  List<PrescriptionTranscription> transcriptions = const <PrescriptionTranscription>[], this.transcriptionCount = 0, this.commentsCount = 0, this.isMine = false, required this.createdAt, required this.updatedAt}): _transcriptions = transcriptions;
  factory _PrescriptionDetail.fromJson(Map<String, dynamic> json) => _$PrescriptionDetailFromJson(json);

@override final  int id;
@override@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) final  PrescriptionStatus status;
@override final  String? city;
@override final  String? notes;
/// "Community reading only. NOT medical advice. ..." Shown on screen.
@override final  String disclaimer;
@override final  int? imageWidth;
@override final  int? imageHeight;
@override final  int? imageSizeBytes;
@override final  PrescriptionTranscription? verifiedTranscription;
 final  List<PrescriptionTranscription> _transcriptions;
@override@JsonKey() List<PrescriptionTranscription> get transcriptions {
  if (_transcriptions is EqualUnmodifiableListView) return _transcriptions;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_transcriptions);
}

/// All readings, not just the five included.
@override@JsonKey() final  int transcriptionCount;
@override@JsonKey() final  int commentsCount;
/// Whether this install uploaded it, and so may delete it.
@override@JsonKey() final  bool isMine;
@override final  DateTime createdAt;
@override final  DateTime updatedAt;

/// Create a copy of PrescriptionDetail
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PrescriptionDetailCopyWith<_PrescriptionDetail> get copyWith => __$PrescriptionDetailCopyWithImpl<_PrescriptionDetail>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PrescriptionDetailToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PrescriptionDetail&&(identical(other.id, id) || other.id == id)&&(identical(other.status, status) || other.status == status)&&(identical(other.city, city) || other.city == city)&&(identical(other.notes, notes) || other.notes == notes)&&(identical(other.disclaimer, disclaimer) || other.disclaimer == disclaimer)&&(identical(other.imageWidth, imageWidth) || other.imageWidth == imageWidth)&&(identical(other.imageHeight, imageHeight) || other.imageHeight == imageHeight)&&(identical(other.imageSizeBytes, imageSizeBytes) || other.imageSizeBytes == imageSizeBytes)&&(identical(other.verifiedTranscription, verifiedTranscription) || other.verifiedTranscription == verifiedTranscription)&&const DeepCollectionEquality().equals(other.transcriptions, _transcriptions)&&(identical(other.transcriptionCount, transcriptionCount) || other.transcriptionCount == transcriptionCount)&&(identical(other.commentsCount, commentsCount) || other.commentsCount == commentsCount)&&(identical(other.isMine, isMine) || other.isMine == isMine)&&(identical(other.createdAt, createdAt) || other.createdAt == createdAt)&&(identical(other.updatedAt, updatedAt) || other.updatedAt == updatedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,status,city,notes,disclaimer,imageWidth,imageHeight,imageSizeBytes,verifiedTranscription,const DeepCollectionEquality().hash(_transcriptions),transcriptionCount,commentsCount,isMine,createdAt,updatedAt);
}

@override
String toString() {
    return 'PrescriptionDetail(id: $id, status: $status, city: $city, notes: $notes, disclaimer: $disclaimer, imageWidth: $imageWidth, imageHeight: $imageHeight, imageSizeBytes: $imageSizeBytes, verifiedTranscription: $verifiedTranscription, transcriptions: $transcriptions, transcriptionCount: $transcriptionCount, commentsCount: $commentsCount, isMine: $isMine, createdAt: $createdAt, updatedAt: $updatedAt)';
}


}

/// @nodoc
abstract mixin class _$PrescriptionDetailCopyWith<$Res> implements $PrescriptionDetailCopyWith<$Res> {
  factory _$PrescriptionDetailCopyWith(_PrescriptionDetail value, $Res Function(_PrescriptionDetail) _then) = __$PrescriptionDetailCopyWithImpl;
@override @useResult
$Res call({
 int id,@JsonKey(unknownEnumValue: PrescriptionStatus.unknown) PrescriptionStatus status, String? city, String? notes, String disclaimer, int? imageWidth, int? imageHeight, int? imageSizeBytes, PrescriptionTranscription? verifiedTranscription, List<PrescriptionTranscription> transcriptions, int transcriptionCount, int commentsCount, bool isMine, DateTime createdAt, DateTime updatedAt
});


@override $PrescriptionTranscriptionCopyWith<$Res>? get verifiedTranscription;

}
/// @nodoc
class __$PrescriptionDetailCopyWithImpl<$Res>
    implements _$PrescriptionDetailCopyWith<$Res> {
  __$PrescriptionDetailCopyWithImpl(this._self, this._then);

  final _PrescriptionDetail _self;
  final $Res Function(_PrescriptionDetail) _then;

/// Create a copy of PrescriptionDetail
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? status = null,Object? city = freezed,Object? notes = freezed,Object? disclaimer = null,Object? imageWidth = freezed,Object? imageHeight = freezed,Object? imageSizeBytes = freezed,Object? verifiedTranscription = freezed,Object? transcriptions = null,Object? transcriptionCount = null,Object? commentsCount = null,Object? isMine = null,Object? createdAt = null,Object? updatedAt = null,}) {
  return _then(_PrescriptionDetail(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as PrescriptionStatus,city: freezed == city ? _self.city : city // ignore: cast_nullable_to_non_nullable
as String?,notes: freezed == notes ? _self.notes : notes // ignore: cast_nullable_to_non_nullable
as String?,disclaimer: null == disclaimer ? _self.disclaimer : disclaimer // ignore: cast_nullable_to_non_nullable
as String,imageWidth: freezed == imageWidth ? _self.imageWidth : imageWidth // ignore: cast_nullable_to_non_nullable
as int?,imageHeight: freezed == imageHeight ? _self.imageHeight : imageHeight // ignore: cast_nullable_to_non_nullable
as int?,imageSizeBytes: freezed == imageSizeBytes ? _self.imageSizeBytes : imageSizeBytes // ignore: cast_nullable_to_non_nullable
as int?,verifiedTranscription: freezed == verifiedTranscription ? _self.verifiedTranscription : verifiedTranscription // ignore: cast_nullable_to_non_nullable
as PrescriptionTranscription?,transcriptions: null == transcriptions ? _self._transcriptions : transcriptions // ignore: cast_nullable_to_non_nullable
as List<PrescriptionTranscription>,transcriptionCount: null == transcriptionCount ? _self.transcriptionCount : transcriptionCount // ignore: cast_nullable_to_non_nullable
as int,commentsCount: null == commentsCount ? _self.commentsCount : commentsCount // ignore: cast_nullable_to_non_nullable
as int,isMine: null == isMine ? _self.isMine : isMine // ignore: cast_nullable_to_non_nullable
as bool,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,updatedAt: null == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}

/// Create a copy of PrescriptionDetail
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$PrescriptionTranscriptionCopyWith<$Res>? get verifiedTranscription {
    if (_self.verifiedTranscription == null) {
    return null;
  }

  return $PrescriptionTranscriptionCopyWith<$Res>(_self.verifiedTranscription!, (value) {
    return _then(_self.copyWith(verifiedTranscription: value));
  });
}
}

// dart format on
