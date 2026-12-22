// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'prescription_transcription.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$PrescriptionTranscription {

 int get id; String get text;@JsonKey(unknownEnumValue: TranscriptionConfidence.medium) TranscriptionConfidence get confidence; int get voteCount;/// The first 8 characters of the verifying device's id. The app shows
/// "Verified by the community" instead.
 String? get verifiedBy; DateTime? get verifiedAt; List<MedicineSummary> get medicines;/// Whether this install wrote it. Its author can't vote on or verify it.
 bool get isMine;/// Whether this install has voted on it. Only the readings list sends it.
 bool get hasMyVote;/// This install's vote: 1, -1, or null.
 int? get myVote; DateTime get createdAt;
/// Create a copy of PrescriptionTranscription
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PrescriptionTranscriptionCopyWith<PrescriptionTranscription> get copyWith => _$PrescriptionTranscriptionCopyWithImpl<PrescriptionTranscription>(this as PrescriptionTranscription, _$identity);

  /// Serializes this PrescriptionTranscription to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PrescriptionTranscription;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PrescriptionTranscription&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.text, _this.text) || other.text == _this.text)&&(identical(other.confidence, _this.confidence) || other.confidence == _this.confidence)&&(identical(other.voteCount, _this.voteCount) || other.voteCount == _this.voteCount)&&(identical(other.verifiedBy, _this.verifiedBy) || other.verifiedBy == _this.verifiedBy)&&(identical(other.verifiedAt, _this.verifiedAt) || other.verifiedAt == _this.verifiedAt)&&const DeepCollectionEquality().equals(other.medicines, _this.medicines)&&(identical(other.isMine, _this.isMine) || other.isMine == _this.isMine)&&(identical(other.hasMyVote, _this.hasMyVote) || other.hasMyVote == _this.hasMyVote)&&(identical(other.myVote, _this.myVote) || other.myVote == _this.myVote)&&(identical(other.createdAt, _this.createdAt) || other.createdAt == _this.createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PrescriptionTranscription;
  return Object.hash(runtimeType,_this.id,_this.text,_this.confidence,_this.voteCount,_this.verifiedBy,_this.verifiedAt,const DeepCollectionEquality().hash(_this.medicines),_this.isMine,_this.hasMyVote,_this.myVote,_this.createdAt);
}

@override
String toString() {
  final _this = this as PrescriptionTranscription;
  return 'PrescriptionTranscription(id: ${_this.id}, text: ${_this.text}, confidence: ${_this.confidence}, voteCount: ${_this.voteCount}, verifiedBy: ${_this.verifiedBy}, verifiedAt: ${_this.verifiedAt}, medicines: ${_this.medicines}, isMine: ${_this.isMine}, hasMyVote: ${_this.hasMyVote}, myVote: ${_this.myVote}, createdAt: ${_this.createdAt})';
}


}

/// @nodoc
abstract mixin class $PrescriptionTranscriptionCopyWith<$Res>  {
  factory $PrescriptionTranscriptionCopyWith(PrescriptionTranscription value, $Res Function(PrescriptionTranscription) _then) = _$PrescriptionTranscriptionCopyWithImpl;
@useResult
$Res call({
 int id, String text,@JsonKey(unknownEnumValue: TranscriptionConfidence.medium) TranscriptionConfidence confidence, int voteCount, String? verifiedBy, DateTime? verifiedAt, List<MedicineSummary> medicines, bool isMine, bool hasMyVote, int? myVote, DateTime createdAt
});




}
/// @nodoc
class _$PrescriptionTranscriptionCopyWithImpl<$Res>
    implements $PrescriptionTranscriptionCopyWith<$Res> {
  _$PrescriptionTranscriptionCopyWithImpl(this._self, this._then);

  final PrescriptionTranscription _self;
  final $Res Function(PrescriptionTranscription) _then;

/// Create a copy of PrescriptionTranscription
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? text = null,Object? confidence = null,Object? voteCount = null,Object? verifiedBy = freezed,Object? verifiedAt = freezed,Object? medicines = null,Object? isMine = null,Object? hasMyVote = null,Object? myVote = freezed,Object? createdAt = null,}) {
  return _then(PrescriptionTranscription(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,text: null == text ? _self.text : text // ignore: cast_nullable_to_non_nullable
as String,confidence: null == confidence ? _self.confidence : confidence // ignore: cast_nullable_to_non_nullable
as TranscriptionConfidence,voteCount: null == voteCount ? _self.voteCount : voteCount // ignore: cast_nullable_to_non_nullable
as int,verifiedBy: freezed == verifiedBy ? _self.verifiedBy : verifiedBy // ignore: cast_nullable_to_non_nullable
as String?,verifiedAt: freezed == verifiedAt ? _self.verifiedAt : verifiedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,medicines: null == medicines ? _self.medicines : medicines // ignore: cast_nullable_to_non_nullable
as List<MedicineSummary>,isMine: null == isMine ? _self.isMine : isMine // ignore: cast_nullable_to_non_nullable
as bool,hasMyVote: null == hasMyVote ? _self.hasMyVote : hasMyVote // ignore: cast_nullable_to_non_nullable
as bool,myVote: freezed == myVote ? _self.myVote : myVote // ignore: cast_nullable_to_non_nullable
as int?,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}

}


/// Adds pattern-matching-related methods to [PrescriptionTranscription].
extension PrescriptionTranscriptionPatterns on PrescriptionTranscription {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PrescriptionTranscription value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PrescriptionTranscription() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PrescriptionTranscription value)  $default,){
final _that = this;
switch (_that) {
case _PrescriptionTranscription():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PrescriptionTranscription value)?  $default,){
final _that = this;
switch (_that) {
case _PrescriptionTranscription() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String text, @JsonKey(unknownEnumValue: TranscriptionConfidence.medium)  TranscriptionConfidence confidence,  int voteCount,  String? verifiedBy,  DateTime? verifiedAt,  List<MedicineSummary> medicines,  bool isMine,  bool hasMyVote,  int? myVote,  DateTime createdAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PrescriptionTranscription() when $default != null:
return $default(_that.id,_that.text,_that.confidence,_that.voteCount,_that.verifiedBy,_that.verifiedAt,_that.medicines,_that.isMine,_that.hasMyVote,_that.myVote,_that.createdAt);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String text, @JsonKey(unknownEnumValue: TranscriptionConfidence.medium)  TranscriptionConfidence confidence,  int voteCount,  String? verifiedBy,  DateTime? verifiedAt,  List<MedicineSummary> medicines,  bool isMine,  bool hasMyVote,  int? myVote,  DateTime createdAt)  $default,) {final _that = this;
switch (_that) {
case _PrescriptionTranscription():
return $default(_that.id,_that.text,_that.confidence,_that.voteCount,_that.verifiedBy,_that.verifiedAt,_that.medicines,_that.isMine,_that.hasMyVote,_that.myVote,_that.createdAt);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String text, @JsonKey(unknownEnumValue: TranscriptionConfidence.medium)  TranscriptionConfidence confidence,  int voteCount,  String? verifiedBy,  DateTime? verifiedAt,  List<MedicineSummary> medicines,  bool isMine,  bool hasMyVote,  int? myVote,  DateTime createdAt)?  $default,) {final _that = this;
switch (_that) {
case _PrescriptionTranscription() when $default != null:
return $default(_that.id,_that.text,_that.confidence,_that.voteCount,_that.verifiedBy,_that.verifiedAt,_that.medicines,_that.isMine,_that.hasMyVote,_that.myVote,_that.createdAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _PrescriptionTranscription extends PrescriptionTranscription {
  const _PrescriptionTranscription({required this.id, required this.text, @JsonKey(unknownEnumValue: TranscriptionConfidence.medium) required this.confidence, required this.voteCount, this.verifiedBy, this.verifiedAt,  List<MedicineSummary> medicines = const <MedicineSummary>[], this.isMine = false, this.hasMyVote = false, this.myVote, required this.createdAt}): _medicines = medicines,super._();
  factory _PrescriptionTranscription.fromJson(Map<String, dynamic> json) => _$PrescriptionTranscriptionFromJson(json);

@override final  int id;
@override final  String text;
@override@JsonKey(unknownEnumValue: TranscriptionConfidence.medium) final  TranscriptionConfidence confidence;
@override final  int voteCount;
/// The first 8 characters of the verifying device's id. The app shows
/// "Verified by the community" instead.
@override final  String? verifiedBy;
@override final  DateTime? verifiedAt;
 final  List<MedicineSummary> _medicines;
@override@JsonKey() List<MedicineSummary> get medicines {
  if (_medicines is EqualUnmodifiableListView) return _medicines;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_medicines);
}

/// Whether this install wrote it. Its author can't vote on or verify it.
@override@JsonKey() final  bool isMine;
/// Whether this install has voted on it. Only the readings list sends it.
@override@JsonKey() final  bool hasMyVote;
/// This install's vote: 1, -1, or null.
@override final  int? myVote;
@override final  DateTime createdAt;

/// Create a copy of PrescriptionTranscription
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PrescriptionTranscriptionCopyWith<_PrescriptionTranscription> get copyWith => __$PrescriptionTranscriptionCopyWithImpl<_PrescriptionTranscription>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PrescriptionTranscriptionToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PrescriptionTranscription&&(identical(other.id, id) || other.id == id)&&(identical(other.text, text) || other.text == text)&&(identical(other.confidence, confidence) || other.confidence == confidence)&&(identical(other.voteCount, voteCount) || other.voteCount == voteCount)&&(identical(other.verifiedBy, verifiedBy) || other.verifiedBy == verifiedBy)&&(identical(other.verifiedAt, verifiedAt) || other.verifiedAt == verifiedAt)&&const DeepCollectionEquality().equals(other.medicines, _medicines)&&(identical(other.isMine, isMine) || other.isMine == isMine)&&(identical(other.hasMyVote, hasMyVote) || other.hasMyVote == hasMyVote)&&(identical(other.myVote, myVote) || other.myVote == myVote)&&(identical(other.createdAt, createdAt) || other.createdAt == createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,text,confidence,voteCount,verifiedBy,verifiedAt,const DeepCollectionEquality().hash(_medicines),isMine,hasMyVote,myVote,createdAt);
}

@override
String toString() {
    return 'PrescriptionTranscription(id: $id, text: $text, confidence: $confidence, voteCount: $voteCount, verifiedBy: $verifiedBy, verifiedAt: $verifiedAt, medicines: $medicines, isMine: $isMine, hasMyVote: $hasMyVote, myVote: $myVote, createdAt: $createdAt)';
}


}

/// @nodoc
abstract mixin class _$PrescriptionTranscriptionCopyWith<$Res> implements $PrescriptionTranscriptionCopyWith<$Res> {
  factory _$PrescriptionTranscriptionCopyWith(_PrescriptionTranscription value, $Res Function(_PrescriptionTranscription) _then) = __$PrescriptionTranscriptionCopyWithImpl;
@override @useResult
$Res call({
 int id, String text,@JsonKey(unknownEnumValue: TranscriptionConfidence.medium) TranscriptionConfidence confidence, int voteCount, String? verifiedBy, DateTime? verifiedAt, List<MedicineSummary> medicines, bool isMine, bool hasMyVote, int? myVote, DateTime createdAt
});




}
/// @nodoc
class __$PrescriptionTranscriptionCopyWithImpl<$Res>
    implements _$PrescriptionTranscriptionCopyWith<$Res> {
  __$PrescriptionTranscriptionCopyWithImpl(this._self, this._then);

  final _PrescriptionTranscription _self;
  final $Res Function(_PrescriptionTranscription) _then;

/// Create a copy of PrescriptionTranscription
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? text = null,Object? confidence = null,Object? voteCount = null,Object? verifiedBy = freezed,Object? verifiedAt = freezed,Object? medicines = null,Object? isMine = null,Object? hasMyVote = null,Object? myVote = freezed,Object? createdAt = null,}) {
  return _then(_PrescriptionTranscription(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,text: null == text ? _self.text : text // ignore: cast_nullable_to_non_nullable
as String,confidence: null == confidence ? _self.confidence : confidence // ignore: cast_nullable_to_non_nullable
as TranscriptionConfidence,voteCount: null == voteCount ? _self.voteCount : voteCount // ignore: cast_nullable_to_non_nullable
as int,verifiedBy: freezed == verifiedBy ? _self.verifiedBy : verifiedBy // ignore: cast_nullable_to_non_nullable
as String?,verifiedAt: freezed == verifiedAt ? _self.verifiedAt : verifiedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,medicines: null == medicines ? _self._medicines : medicines // ignore: cast_nullable_to_non_nullable
as List<MedicineSummary>,isMine: null == isMine ? _self.isMine : isMine // ignore: cast_nullable_to_non_nullable
as bool,hasMyVote: null == hasMyVote ? _self.hasMyVote : hasMyVote // ignore: cast_nullable_to_non_nullable
as bool,myVote: freezed == myVote ? _self.myVote : myVote // ignore: cast_nullable_to_non_nullable
as int?,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}


}


/// @nodoc
mixin _$VoteResult {

 int get transcriptionId; int get voteCount; int get myVote;
/// Create a copy of VoteResult
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$VoteResultCopyWith<VoteResult> get copyWith => _$VoteResultCopyWithImpl<VoteResult>(this as VoteResult, _$identity);

  /// Serializes this VoteResult to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as VoteResult;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is VoteResult&&(identical(other.transcriptionId, _this.transcriptionId) || other.transcriptionId == _this.transcriptionId)&&(identical(other.voteCount, _this.voteCount) || other.voteCount == _this.voteCount)&&(identical(other.myVote, _this.myVote) || other.myVote == _this.myVote));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as VoteResult;
  return Object.hash(runtimeType,_this.transcriptionId,_this.voteCount,_this.myVote);
}

@override
String toString() {
  final _this = this as VoteResult;
  return 'VoteResult(transcriptionId: ${_this.transcriptionId}, voteCount: ${_this.voteCount}, myVote: ${_this.myVote})';
}


}

/// @nodoc
abstract mixin class $VoteResultCopyWith<$Res>  {
  factory $VoteResultCopyWith(VoteResult value, $Res Function(VoteResult) _then) = _$VoteResultCopyWithImpl;
@useResult
$Res call({
 int transcriptionId, int voteCount, int myVote
});




}
/// @nodoc
class _$VoteResultCopyWithImpl<$Res>
    implements $VoteResultCopyWith<$Res> {
  _$VoteResultCopyWithImpl(this._self, this._then);

  final VoteResult _self;
  final $Res Function(VoteResult) _then;

/// Create a copy of VoteResult
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? transcriptionId = null,Object? voteCount = null,Object? myVote = null,}) {
  return _then(VoteResult(
transcriptionId: null == transcriptionId ? _self.transcriptionId : transcriptionId // ignore: cast_nullable_to_non_nullable
as int,voteCount: null == voteCount ? _self.voteCount : voteCount // ignore: cast_nullable_to_non_nullable
as int,myVote: null == myVote ? _self.myVote : myVote // ignore: cast_nullable_to_non_nullable
as int,
  ));
}

}


/// Adds pattern-matching-related methods to [VoteResult].
extension VoteResultPatterns on VoteResult {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _VoteResult value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _VoteResult() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _VoteResult value)  $default,){
final _that = this;
switch (_that) {
case _VoteResult():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _VoteResult value)?  $default,){
final _that = this;
switch (_that) {
case _VoteResult() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int transcriptionId,  int voteCount,  int myVote)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _VoteResult() when $default != null:
return $default(_that.transcriptionId,_that.voteCount,_that.myVote);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int transcriptionId,  int voteCount,  int myVote)  $default,) {final _that = this;
switch (_that) {
case _VoteResult():
return $default(_that.transcriptionId,_that.voteCount,_that.myVote);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int transcriptionId,  int voteCount,  int myVote)?  $default,) {final _that = this;
switch (_that) {
case _VoteResult() when $default != null:
return $default(_that.transcriptionId,_that.voteCount,_that.myVote);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _VoteResult implements VoteResult {
  const _VoteResult({required this.transcriptionId, required this.voteCount, required this.myVote});
  factory _VoteResult.fromJson(Map<String, dynamic> json) => _$VoteResultFromJson(json);

@override final  int transcriptionId;
@override final  int voteCount;
@override final  int myVote;

/// Create a copy of VoteResult
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$VoteResultCopyWith<_VoteResult> get copyWith => __$VoteResultCopyWithImpl<_VoteResult>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$VoteResultToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _VoteResult&&(identical(other.transcriptionId, transcriptionId) || other.transcriptionId == transcriptionId)&&(identical(other.voteCount, voteCount) || other.voteCount == voteCount)&&(identical(other.myVote, myVote) || other.myVote == myVote));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,transcriptionId,voteCount,myVote);
}

@override
String toString() {
    return 'VoteResult(transcriptionId: $transcriptionId, voteCount: $voteCount, myVote: $myVote)';
}


}

/// @nodoc
abstract mixin class _$VoteResultCopyWith<$Res> implements $VoteResultCopyWith<$Res> {
  factory _$VoteResultCopyWith(_VoteResult value, $Res Function(_VoteResult) _then) = __$VoteResultCopyWithImpl;
@override @useResult
$Res call({
 int transcriptionId, int voteCount, int myVote
});




}
/// @nodoc
class __$VoteResultCopyWithImpl<$Res>
    implements _$VoteResultCopyWith<$Res> {
  __$VoteResultCopyWithImpl(this._self, this._then);

  final _VoteResult _self;
  final $Res Function(_VoteResult) _then;

/// Create a copy of VoteResult
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? transcriptionId = null,Object? voteCount = null,Object? myVote = null,}) {
  return _then(_VoteResult(
transcriptionId: null == transcriptionId ? _self.transcriptionId : transcriptionId // ignore: cast_nullable_to_non_nullable
as int,voteCount: null == voteCount ? _self.voteCount : voteCount // ignore: cast_nullable_to_non_nullable
as int,myVote: null == myVote ? _self.myVote : myVote // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}

// dart format on
