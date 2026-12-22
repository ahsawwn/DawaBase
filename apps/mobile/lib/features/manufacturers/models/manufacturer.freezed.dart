// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'manufacturer.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$Manufacturer {

 int get id; String get name; String? get country; String? get website;
/// Create a copy of Manufacturer
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ManufacturerCopyWith<Manufacturer> get copyWith => _$ManufacturerCopyWithImpl<Manufacturer>(this as Manufacturer, _$identity);

  /// Serializes this Manufacturer to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as Manufacturer;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Manufacturer&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.country, _this.country) || other.country == _this.country)&&(identical(other.website, _this.website) || other.website == _this.website));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as Manufacturer;
  return Object.hash(runtimeType,_this.id,_this.name,_this.country,_this.website);
}

@override
String toString() {
  final _this = this as Manufacturer;
  return 'Manufacturer(id: ${_this.id}, name: ${_this.name}, country: ${_this.country}, website: ${_this.website})';
}


}

/// @nodoc
abstract mixin class $ManufacturerCopyWith<$Res>  {
  factory $ManufacturerCopyWith(Manufacturer value, $Res Function(Manufacturer) _then) = _$ManufacturerCopyWithImpl;
@useResult
$Res call({
 int id, String name, String? country, String? website
});




}
/// @nodoc
class _$ManufacturerCopyWithImpl<$Res>
    implements $ManufacturerCopyWith<$Res> {
  _$ManufacturerCopyWithImpl(this._self, this._then);

  final Manufacturer _self;
  final $Res Function(Manufacturer) _then;

/// Create a copy of Manufacturer
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,Object? country = freezed,Object? website = freezed,}) {
  return _then(Manufacturer(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,country: freezed == country ? _self.country : country // ignore: cast_nullable_to_non_nullable
as String?,website: freezed == website ? _self.website : website // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [Manufacturer].
extension ManufacturerPatterns on Manufacturer {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Manufacturer value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Manufacturer() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Manufacturer value)  $default,){
final _that = this;
switch (_that) {
case _Manufacturer():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Manufacturer value)?  $default,){
final _that = this;
switch (_that) {
case _Manufacturer() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String name,  String? country,  String? website)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Manufacturer() when $default != null:
return $default(_that.id,_that.name,_that.country,_that.website);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String name,  String? country,  String? website)  $default,) {final _that = this;
switch (_that) {
case _Manufacturer():
return $default(_that.id,_that.name,_that.country,_that.website);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String name,  String? country,  String? website)?  $default,) {final _that = this;
switch (_that) {
case _Manufacturer() when $default != null:
return $default(_that.id,_that.name,_that.country,_that.website);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _Manufacturer implements Manufacturer {
  const _Manufacturer({required this.id, required this.name, this.country, this.website});
  factory _Manufacturer.fromJson(Map<String, dynamic> json) => _$ManufacturerFromJson(json);

@override final  int id;
@override final  String name;
@override final  String? country;
@override final  String? website;

/// Create a copy of Manufacturer
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ManufacturerCopyWith<_Manufacturer> get copyWith => __$ManufacturerCopyWithImpl<_Manufacturer>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ManufacturerToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Manufacturer&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name)&&(identical(other.country, country) || other.country == country)&&(identical(other.website, website) || other.website == website));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,name,country,website);
}

@override
String toString() {
    return 'Manufacturer(id: $id, name: $name, country: $country, website: $website)';
}


}

/// @nodoc
abstract mixin class _$ManufacturerCopyWith<$Res> implements $ManufacturerCopyWith<$Res> {
  factory _$ManufacturerCopyWith(_Manufacturer value, $Res Function(_Manufacturer) _then) = __$ManufacturerCopyWithImpl;
@override @useResult
$Res call({
 int id, String name, String? country, String? website
});




}
/// @nodoc
class __$ManufacturerCopyWithImpl<$Res>
    implements _$ManufacturerCopyWith<$Res> {
  __$ManufacturerCopyWithImpl(this._self, this._then);

  final _Manufacturer _self;
  final $Res Function(_Manufacturer) _then;

/// Create a copy of Manufacturer
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,Object? country = freezed,Object? website = freezed,}) {
  return _then(_Manufacturer(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,country: freezed == country ? _self.country : country // ignore: cast_nullable_to_non_nullable
as String?,website: freezed == website ? _self.website : website // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$ManufacturerDetail {

 int get id; String get name; String? get country; String? get website; List<MedicineSummary> get medicines;
/// Create a copy of ManufacturerDetail
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ManufacturerDetailCopyWith<ManufacturerDetail> get copyWith => _$ManufacturerDetailCopyWithImpl<ManufacturerDetail>(this as ManufacturerDetail, _$identity);

  /// Serializes this ManufacturerDetail to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as ManufacturerDetail;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ManufacturerDetail&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.country, _this.country) || other.country == _this.country)&&(identical(other.website, _this.website) || other.website == _this.website)&&const DeepCollectionEquality().equals(other.medicines, _this.medicines));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as ManufacturerDetail;
  return Object.hash(runtimeType,_this.id,_this.name,_this.country,_this.website,const DeepCollectionEquality().hash(_this.medicines));
}

@override
String toString() {
  final _this = this as ManufacturerDetail;
  return 'ManufacturerDetail(id: ${_this.id}, name: ${_this.name}, country: ${_this.country}, website: ${_this.website}, medicines: ${_this.medicines})';
}


}

/// @nodoc
abstract mixin class $ManufacturerDetailCopyWith<$Res>  {
  factory $ManufacturerDetailCopyWith(ManufacturerDetail value, $Res Function(ManufacturerDetail) _then) = _$ManufacturerDetailCopyWithImpl;
@useResult
$Res call({
 int id, String name, String? country, String? website, List<MedicineSummary> medicines
});




}
/// @nodoc
class _$ManufacturerDetailCopyWithImpl<$Res>
    implements $ManufacturerDetailCopyWith<$Res> {
  _$ManufacturerDetailCopyWithImpl(this._self, this._then);

  final ManufacturerDetail _self;
  final $Res Function(ManufacturerDetail) _then;

/// Create a copy of ManufacturerDetail
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,Object? country = freezed,Object? website = freezed,Object? medicines = null,}) {
  return _then(ManufacturerDetail(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,country: freezed == country ? _self.country : country // ignore: cast_nullable_to_non_nullable
as String?,website: freezed == website ? _self.website : website // ignore: cast_nullable_to_non_nullable
as String?,medicines: null == medicines ? _self.medicines : medicines // ignore: cast_nullable_to_non_nullable
as List<MedicineSummary>,
  ));
}

}


/// Adds pattern-matching-related methods to [ManufacturerDetail].
extension ManufacturerDetailPatterns on ManufacturerDetail {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ManufacturerDetail value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ManufacturerDetail() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ManufacturerDetail value)  $default,){
final _that = this;
switch (_that) {
case _ManufacturerDetail():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ManufacturerDetail value)?  $default,){
final _that = this;
switch (_that) {
case _ManufacturerDetail() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int id,  String name,  String? country,  String? website,  List<MedicineSummary> medicines)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ManufacturerDetail() when $default != null:
return $default(_that.id,_that.name,_that.country,_that.website,_that.medicines);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int id,  String name,  String? country,  String? website,  List<MedicineSummary> medicines)  $default,) {final _that = this;
switch (_that) {
case _ManufacturerDetail():
return $default(_that.id,_that.name,_that.country,_that.website,_that.medicines);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int id,  String name,  String? country,  String? website,  List<MedicineSummary> medicines)?  $default,) {final _that = this;
switch (_that) {
case _ManufacturerDetail() when $default != null:
return $default(_that.id,_that.name,_that.country,_that.website,_that.medicines);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _ManufacturerDetail implements ManufacturerDetail {
  const _ManufacturerDetail({required this.id, required this.name, this.country, this.website, required  List<MedicineSummary> medicines}): _medicines = medicines;
  factory _ManufacturerDetail.fromJson(Map<String, dynamic> json) => _$ManufacturerDetailFromJson(json);

@override final  int id;
@override final  String name;
@override final  String? country;
@override final  String? website;
 final  List<MedicineSummary> _medicines;
@override List<MedicineSummary> get medicines {
  if (_medicines is EqualUnmodifiableListView) return _medicines;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_medicines);
}


/// Create a copy of ManufacturerDetail
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ManufacturerDetailCopyWith<_ManufacturerDetail> get copyWith => __$ManufacturerDetailCopyWithImpl<_ManufacturerDetail>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ManufacturerDetailToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ManufacturerDetail&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name)&&(identical(other.country, country) || other.country == country)&&(identical(other.website, website) || other.website == website)&&const DeepCollectionEquality().equals(other.medicines, _medicines));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,name,country,website,const DeepCollectionEquality().hash(_medicines));
}

@override
String toString() {
    return 'ManufacturerDetail(id: $id, name: $name, country: $country, website: $website, medicines: $medicines)';
}


}

/// @nodoc
abstract mixin class _$ManufacturerDetailCopyWith<$Res> implements $ManufacturerDetailCopyWith<$Res> {
  factory _$ManufacturerDetailCopyWith(_ManufacturerDetail value, $Res Function(_ManufacturerDetail) _then) = __$ManufacturerDetailCopyWithImpl;
@override @useResult
$Res call({
 int id, String name, String? country, String? website, List<MedicineSummary> medicines
});




}
/// @nodoc
class __$ManufacturerDetailCopyWithImpl<$Res>
    implements _$ManufacturerDetailCopyWith<$Res> {
  __$ManufacturerDetailCopyWithImpl(this._self, this._then);

  final _ManufacturerDetail _self;
  final $Res Function(_ManufacturerDetail) _then;

/// Create a copy of ManufacturerDetail
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,Object? country = freezed,Object? website = freezed,Object? medicines = null,}) {
  return _then(_ManufacturerDetail(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as int,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,country: freezed == country ? _self.country : country // ignore: cast_nullable_to_non_nullable
as String?,website: freezed == website ? _self.website : website // ignore: cast_nullable_to_non_nullable
as String?,medicines: null == medicines ? _self._medicines : medicines // ignore: cast_nullable_to_non_nullable
as List<MedicineSummary>,
  ));
}


}

// dart format on
