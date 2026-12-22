// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'prescription_comment.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$PrescriptionComment {

 int get id; String get text; bool get isMine; DateTime get createdAt;
/// Create a copy of PrescriptionComment
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PrescriptionCommentCopyWith<PrescriptionComment> get copyWith => _$PrescriptionCommentCopyWithImpl<PrescriptionComment>(this as PrescriptionComment, _$identity);

  /// Serializes this PrescriptionComment to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PrescriptionComment;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PrescriptionComment&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.text, _this.text) || other.text == _this.text)&&(identical(other.isMine, _this.isMine) || other.isMine == _this.isMine)&&(identical(other.createdAt, _this.createdAt) || other.createdAt == _this.createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PrescriptionComment;
  return Object.hash(runtimeType,_this.id,_this.text,_this.isMine,_this.createdAt);
}

@override
String toString() {
  final _this = this as PrescriptionComment;
  return 'PrescriptionComment(id: ${_this.id}, text: ${_this.text}, isMine: ${_this.isMine}, createdAt: ${_this.createdAt})';
}


}

/// @nodoc
abstract mixin class $PrescriptionCommentCopyWith<$Res>  {
  factory $PrescriptionCommentCopyWith(PrescriptionComment value, $Res Function(PrescriptionComment) _then) = _$PrescriptionCommentCopyWithImpl;
@useResult
$Res call({
 int id, String text, bool isMine, DateTime createdAt
});




}
/// @nodoc
class _$PrescriptionCommentCopyWithImpl<$Res>
    implements $PrescriptionCommentCopyWith<$Res> {
  _$PrescriptionCommentCopyWithImpl(this._self, this._then);

  final PrescriptionComment _self;
  final $Res Function(PrescriptionComment) _then;

/// Create a copy of PrescriptionComment
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? text = null,Object? isMine = null,Object? createdAt = null,}) {
  return _then(PrescriptionComment(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,text: null == text ? _self.text : text // ignore: cast_nullable_to_non_nullable
as String,isMine: null == isMine ? _self.isMine : isMine // ignore: cast_nullable_to_non_nullable
as bool,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}

}


/// Adds pattern-matching-related methods to [PrescriptionComment].
extension PrescriptionCommentPatterns on PrescriptionComment {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PrescriptionComment value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PrescriptionComment() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PrescriptionComment value)  $default,){
final _that = this;
switch (_that) {
case _PrescriptionComment():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PrescriptionComment value)?  $default,){
final _that = this;
switch (_that) {
case _PrescriptionComment() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String text,  bool isMine,  DateTime createdAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PrescriptionComment() when $default != null:
return $default(_that.id,_that.text,_that.isMine,_that.createdAt);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String text,  bool isMine,  DateTime createdAt)  $default,) {final _that = this;
switch (_that) {
case _PrescriptionComment():
return $default(_that.id,_that.text,_that.isMine,_that.createdAt);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String text,  bool isMine,  DateTime createdAt)?  $default,) {final _that = this;
switch (_that) {
case _PrescriptionComment() when $default != null:
return $default(_that.id,_that.text,_that.isMine,_that.createdAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _PrescriptionComment implements PrescriptionComment {
  const _PrescriptionComment({required this.id, required this.text, this.isMine = false, required this.createdAt});
  factory _PrescriptionComment.fromJson(Map<String, dynamic> json) => _$PrescriptionCommentFromJson(json);

@override final  int id;
@override final  String text;
@override@JsonKey() final  bool isMine;
@override final  DateTime createdAt;

/// Create a copy of PrescriptionComment
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PrescriptionCommentCopyWith<_PrescriptionComment> get copyWith => __$PrescriptionCommentCopyWithImpl<_PrescriptionComment>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PrescriptionCommentToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PrescriptionComment&&(identical(other.id, id) || other.id == id)&&(identical(other.text, text) || other.text == text)&&(identical(other.isMine, isMine) || other.isMine == isMine)&&(identical(other.createdAt, createdAt) || other.createdAt == createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,text,isMine,createdAt);
}

@override
String toString() {
    return 'PrescriptionComment(id: $id, text: $text, isMine: $isMine, createdAt: $createdAt)';
}


}

/// @nodoc
abstract mixin class _$PrescriptionCommentCopyWith<$Res> implements $PrescriptionCommentCopyWith<$Res> {
  factory _$PrescriptionCommentCopyWith(_PrescriptionComment value, $Res Function(_PrescriptionComment) _then) = __$PrescriptionCommentCopyWithImpl;
@override @useResult
$Res call({
 int id, String text, bool isMine, DateTime createdAt
});




}
/// @nodoc
class __$PrescriptionCommentCopyWithImpl<$Res>
    implements _$PrescriptionCommentCopyWith<$Res> {
  __$PrescriptionCommentCopyWithImpl(this._self, this._then);

  final _PrescriptionComment _self;
  final $Res Function(_PrescriptionComment) _then;

/// Create a copy of PrescriptionComment
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? text = null,Object? isMine = null,Object? createdAt = null,}) {
  return _then(_PrescriptionComment(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,text: null == text ? _self.text : text // ignore: cast_nullable_to_non_nullable
as String,isMine: null == isMine ? _self.isMine : isMine // ignore: cast_nullable_to_non_nullable
as bool,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}


}

// dart format on
