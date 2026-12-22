// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'generic.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$Generic {

 int get id; String get name; String? get description;
/// Create a copy of Generic
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$GenericCopyWith<Generic> get copyWith => _$GenericCopyWithImpl<Generic>(this as Generic, _$identity);

  /// Serializes this Generic to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as Generic;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Generic&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.description, _this.description) || other.description == _this.description));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as Generic;
  return Object.hash(runtimeType,_this.id,_this.name,_this.description);
}

@override
String toString() {
  final _this = this as Generic;
  return 'Generic(id: ${_this.id}, name: ${_this.name}, description: ${_this.description})';
}


}

/// @nodoc
abstract mixin class $GenericCopyWith<$Res>  {
  factory $GenericCopyWith(Generic value, $Res Function(Generic) _then) = _$GenericCopyWithImpl;
@useResult
$Res call({
 int id, String name, String? description
});




}
/// @nodoc
class _$GenericCopyWithImpl<$Res>
    implements $GenericCopyWith<$Res> {
  _$GenericCopyWithImpl(this._self, this._then);

  final Generic _self;
  final $Res Function(Generic) _then;

/// Create a copy of Generic
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,Object? description = freezed,}) {
  return _then(Generic(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,description: freezed == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [Generic].
extension GenericPatterns on Generic {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Generic value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Generic() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Generic value)  $default,){
final _that = this;
switch (_that) {
case _Generic():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Generic value)?  $default,){
final _that = this;
switch (_that) {
case _Generic() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String name,  String? description)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Generic() when $default != null:
return $default(_that.id,_that.name,_that.description);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String name,  String? description)  $default,) {final _that = this;
switch (_that) {
case _Generic():
return $default(_that.id,_that.name,_that.description);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String name,  String? description)?  $default,) {final _that = this;
switch (_that) {
case _Generic() when $default != null:
return $default(_that.id,_that.name,_that.description);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _Generic implements Generic {
  const _Generic({required this.id, required this.name, this.description});
  factory _Generic.fromJson(Map<String, dynamic> json) => _$GenericFromJson(json);

@override final  int id;
@override final  String name;
@override final  String? description;

/// Create a copy of Generic
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$GenericCopyWith<_Generic> get copyWith => __$GenericCopyWithImpl<_Generic>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$GenericToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Generic&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name)&&(identical(other.description, description) || other.description == description));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,name,description);
}

@override
String toString() {
    return 'Generic(id: $id, name: $name, description: $description)';
}


}

/// @nodoc
abstract mixin class _$GenericCopyWith<$Res> implements $GenericCopyWith<$Res> {
  factory _$GenericCopyWith(_Generic value, $Res Function(_Generic) _then) = __$GenericCopyWithImpl;
@override @useResult
$Res call({
 int id, String name, String? description
});




}
/// @nodoc
class __$GenericCopyWithImpl<$Res>
    implements _$GenericCopyWith<$Res> {
  __$GenericCopyWithImpl(this._self, this._then);

  final _Generic _self;
  final $Res Function(_Generic) _then;

/// Create a copy of Generic
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,Object? description = freezed,}) {
  return _then(_Generic(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,description: freezed == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$GenericDetail {

 int get id; String get name; String? get description; List<MedicineSummary> get medicines;
/// Create a copy of GenericDetail
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$GenericDetailCopyWith<GenericDetail> get copyWith => _$GenericDetailCopyWithImpl<GenericDetail>(this as GenericDetail, _$identity);

  /// Serializes this GenericDetail to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as GenericDetail;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is GenericDetail&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.description, _this.description) || other.description == _this.description)&&const DeepCollectionEquality().equals(other.medicines, _this.medicines));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as GenericDetail;
  return Object.hash(runtimeType,_this.id,_this.name,_this.description,const DeepCollectionEquality().hash(_this.medicines));
}

@override
String toString() {
  final _this = this as GenericDetail;
  return 'GenericDetail(id: ${_this.id}, name: ${_this.name}, description: ${_this.description}, medicines: ${_this.medicines})';
}


}

/// @nodoc
abstract mixin class $GenericDetailCopyWith<$Res>  {
  factory $GenericDetailCopyWith(GenericDetail value, $Res Function(GenericDetail) _then) = _$GenericDetailCopyWithImpl;
@useResult
$Res call({
 int id, String name, String? description, List<MedicineSummary> medicines
});




}
/// @nodoc
class _$GenericDetailCopyWithImpl<$Res>
    implements $GenericDetailCopyWith<$Res> {
  _$GenericDetailCopyWithImpl(this._self, this._then);

  final GenericDetail _self;
  final $Res Function(GenericDetail) _then;

/// Create a copy of GenericDetail
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,Object? description = freezed,Object? medicines = null,}) {
  return _then(GenericDetail(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,description: freezed == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String?,medicines: null == medicines ? _self.medicines : medicines // ignore: cast_nullable_to_non_nullable
as List<MedicineSummary>,
  ));
}

}


/// Adds pattern-matching-related methods to [GenericDetail].
extension GenericDetailPatterns on GenericDetail {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _GenericDetail value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _GenericDetail() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _GenericDetail value)  $default,){
final _that = this;
switch (_that) {
case _GenericDetail():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _GenericDetail value)?  $default,){
final _that = this;
switch (_that) {
case _GenericDetail() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String name,  String? description,  List<MedicineSummary> medicines)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _GenericDetail() when $default != null:
return $default(_that.id,_that.name,_that.description,_that.medicines);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String name,  String? description,  List<MedicineSummary> medicines)  $default,) {final _that = this;
switch (_that) {
case _GenericDetail():
return $default(_that.id,_that.name,_that.description,_that.medicines);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String name,  String? description,  List<MedicineSummary> medicines)?  $default,) {final _that = this;
switch (_that) {
case _GenericDetail() when $default != null:
return $default(_that.id,_that.name,_that.description,_that.medicines);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _GenericDetail implements GenericDetail {
  const _GenericDetail({required this.id, required this.name, this.description, required  List<MedicineSummary> medicines}): _medicines = medicines;
  factory _GenericDetail.fromJson(Map<String, dynamic> json) => _$GenericDetailFromJson(json);

@override final  int id;
@override final  String name;
@override final  String? description;
 final  List<MedicineSummary> _medicines;
@override List<MedicineSummary> get medicines {
  if (_medicines is EqualUnmodifiableListView) return _medicines;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_medicines);
}


/// Create a copy of GenericDetail
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$GenericDetailCopyWith<_GenericDetail> get copyWith => __$GenericDetailCopyWithImpl<_GenericDetail>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$GenericDetailToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _GenericDetail&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name)&&(identical(other.description, description) || other.description == description)&&const DeepCollectionEquality().equals(other.medicines, _medicines));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,name,description,const DeepCollectionEquality().hash(_medicines));
}

@override
String toString() {
    return 'GenericDetail(id: $id, name: $name, description: $description, medicines: $medicines)';
}


}

/// @nodoc
abstract mixin class _$GenericDetailCopyWith<$Res> implements $GenericDetailCopyWith<$Res> {
  factory _$GenericDetailCopyWith(_GenericDetail value, $Res Function(_GenericDetail) _then) = __$GenericDetailCopyWithImpl;
@override @useResult
$Res call({
 int id, String name, String? description, List<MedicineSummary> medicines
});




}
/// @nodoc
class __$GenericDetailCopyWithImpl<$Res>
    implements _$GenericDetailCopyWith<$Res> {
  __$GenericDetailCopyWithImpl(this._self, this._then);

  final _GenericDetail _self;
  final $Res Function(_GenericDetail) _then;

/// Create a copy of GenericDetail
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,Object? description = freezed,Object? medicines = null,}) {
  return _then(_GenericDetail(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,description: freezed == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String?,medicines: null == medicines ? _self._medicines : medicines // ignore: cast_nullable_to_non_nullable
as List<MedicineSummary>,
  ));
}


}

// dart format on
