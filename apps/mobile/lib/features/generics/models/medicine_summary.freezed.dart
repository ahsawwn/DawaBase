// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'medicine_summary.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$MedicineSummary {

 int get id; String get name; String get strength; String get dosageForm; bool? get verified;
/// Create a copy of MedicineSummary
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$MedicineSummaryCopyWith<MedicineSummary> get copyWith => _$MedicineSummaryCopyWithImpl<MedicineSummary>(this as MedicineSummary, _$identity);

  /// Serializes this MedicineSummary to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as MedicineSummary;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is MedicineSummary&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.strength, _this.strength) || other.strength == _this.strength)&&(identical(other.dosageForm, _this.dosageForm) || other.dosageForm == _this.dosageForm)&&(identical(other.verified, _this.verified) || other.verified == _this.verified));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as MedicineSummary;
  return Object.hash(runtimeType,_this.id,_this.name,_this.strength,_this.dosageForm,_this.verified);
}

@override
String toString() {
  final _this = this as MedicineSummary;
  return 'MedicineSummary(id: ${_this.id}, name: ${_this.name}, strength: ${_this.strength}, dosageForm: ${_this.dosageForm}, verified: ${_this.verified})';
}


}

/// @nodoc
abstract mixin class $MedicineSummaryCopyWith<$Res>  {
  factory $MedicineSummaryCopyWith(MedicineSummary value, $Res Function(MedicineSummary) _then) = _$MedicineSummaryCopyWithImpl;
@useResult
$Res call({
 int id, String name, String strength, String dosageForm, bool? verified
});




}
/// @nodoc
class _$MedicineSummaryCopyWithImpl<$Res>
    implements $MedicineSummaryCopyWith<$Res> {
  _$MedicineSummaryCopyWithImpl(this._self, this._then);

  final MedicineSummary _self;
  final $Res Function(MedicineSummary) _then;

/// Create a copy of MedicineSummary
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,Object? strength = null,Object? dosageForm = null,Object? verified = freezed,}) {
  return _then(MedicineSummary(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,strength: null == strength ? _self.strength : strength // ignore: cast_nullable_to_non_nullable
as String,dosageForm: null == dosageForm ? _self.dosageForm : dosageForm // ignore: cast_nullable_to_non_nullable
as String,verified: freezed == verified ? _self.verified : verified // ignore: cast_nullable_to_non_nullable
as bool?,
  ));
}

}


/// Adds pattern-matching-related methods to [MedicineSummary].
extension MedicineSummaryPatterns on MedicineSummary {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _MedicineSummary value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _MedicineSummary() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _MedicineSummary value)  $default,){
final _that = this;
switch (_that) {
case _MedicineSummary():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _MedicineSummary value)?  $default,){
final _that = this;
switch (_that) {
case _MedicineSummary() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String name,  String strength,  String dosageForm,  bool? verified)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _MedicineSummary() when $default != null:
return $default(_that.id,_that.name,_that.strength,_that.dosageForm,_that.verified);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String name,  String strength,  String dosageForm,  bool? verified)  $default,) {final _that = this;
switch (_that) {
case _MedicineSummary():
return $default(_that.id,_that.name,_that.strength,_that.dosageForm,_that.verified);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String name,  String strength,  String dosageForm,  bool? verified)?  $default,) {final _that = this;
switch (_that) {
case _MedicineSummary() when $default != null:
return $default(_that.id,_that.name,_that.strength,_that.dosageForm,_that.verified);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _MedicineSummary implements MedicineSummary {
  const _MedicineSummary({required this.id, required this.name, required this.strength, required this.dosageForm, this.verified});
  factory _MedicineSummary.fromJson(Map<String, dynamic> json) => _$MedicineSummaryFromJson(json);

@override final  int id;
@override final  String name;
@override final  String strength;
@override final  String dosageForm;
@override final  bool? verified;

/// Create a copy of MedicineSummary
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$MedicineSummaryCopyWith<_MedicineSummary> get copyWith => __$MedicineSummaryCopyWithImpl<_MedicineSummary>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$MedicineSummaryToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _MedicineSummary&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name)&&(identical(other.strength, strength) || other.strength == strength)&&(identical(other.dosageForm, dosageForm) || other.dosageForm == dosageForm)&&(identical(other.verified, verified) || other.verified == verified));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,name,strength,dosageForm,verified);
}

@override
String toString() {
    return 'MedicineSummary(id: $id, name: $name, strength: $strength, dosageForm: $dosageForm, verified: $verified)';
}


}

/// @nodoc
abstract mixin class _$MedicineSummaryCopyWith<$Res> implements $MedicineSummaryCopyWith<$Res> {
  factory _$MedicineSummaryCopyWith(_MedicineSummary value, $Res Function(_MedicineSummary) _then) = __$MedicineSummaryCopyWithImpl;
@override @useResult
$Res call({
 int id, String name, String strength, String dosageForm, bool? verified
});




}
/// @nodoc
class __$MedicineSummaryCopyWithImpl<$Res>
    implements _$MedicineSummaryCopyWith<$Res> {
  __$MedicineSummaryCopyWithImpl(this._self, this._then);

  final _MedicineSummary _self;
  final $Res Function(_MedicineSummary) _then;

/// Create a copy of MedicineSummary
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,Object? strength = null,Object? dosageForm = null,Object? verified = freezed,}) {
  return _then(_MedicineSummary(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,strength: null == strength ? _self.strength : strength // ignore: cast_nullable_to_non_nullable
as String,dosageForm: null == dosageForm ? _self.dosageForm : dosageForm // ignore: cast_nullable_to_non_nullable
as String,verified: freezed == verified ? _self.verified : verified // ignore: cast_nullable_to_non_nullable
as bool?,
  ));
}


}

// dart format on
