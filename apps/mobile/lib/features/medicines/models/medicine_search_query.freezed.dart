// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'medicine_search_query.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$MedicineSearchQuery {

 String? get q; String? get dosageForm; int? get genericId; int? get manufacturerId; int? get categoryId; int get limit;
/// Create a copy of MedicineSearchQuery
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$MedicineSearchQueryCopyWith<MedicineSearchQuery> get copyWith => _$MedicineSearchQueryCopyWithImpl<MedicineSearchQuery>(this as MedicineSearchQuery, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as MedicineSearchQuery;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is MedicineSearchQuery&&(identical(other.q, _this.q) || other.q == _this.q)&&(identical(other.dosageForm, _this.dosageForm) || other.dosageForm == _this.dosageForm)&&(identical(other.genericId, _this.genericId) || other.genericId == _this.genericId)&&(identical(other.manufacturerId, _this.manufacturerId) || other.manufacturerId == _this.manufacturerId)&&(identical(other.categoryId, _this.categoryId) || other.categoryId == _this.categoryId)&&(identical(other.limit, _this.limit) || other.limit == _this.limit));
}


@override
int get hashCode {
  final _this = this as MedicineSearchQuery;
  return Object.hash(runtimeType,_this.q,_this.dosageForm,_this.genericId,_this.manufacturerId,_this.categoryId,_this.limit);
}

@override
String toString() {
  final _this = this as MedicineSearchQuery;
  return 'MedicineSearchQuery(q: ${_this.q}, dosageForm: ${_this.dosageForm}, genericId: ${_this.genericId}, manufacturerId: ${_this.manufacturerId}, categoryId: ${_this.categoryId}, limit: ${_this.limit})';
}


}

/// @nodoc
abstract mixin class $MedicineSearchQueryCopyWith<$Res>  {
  factory $MedicineSearchQueryCopyWith(MedicineSearchQuery value, $Res Function(MedicineSearchQuery) _then) = _$MedicineSearchQueryCopyWithImpl;
@useResult
$Res call({
 String? q, String? dosageForm, int? genericId, int? manufacturerId, int? categoryId, int limit
});




}
/// @nodoc
class _$MedicineSearchQueryCopyWithImpl<$Res>
    implements $MedicineSearchQueryCopyWith<$Res> {
  _$MedicineSearchQueryCopyWithImpl(this._self, this._then);

  final MedicineSearchQuery _self;
  final $Res Function(MedicineSearchQuery) _then;

/// Create a copy of MedicineSearchQuery
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? q = freezed,Object? dosageForm = freezed,Object? genericId = freezed,Object? manufacturerId = freezed,Object? categoryId = freezed,Object? limit = null,}) {
  return _then(MedicineSearchQuery(
q: freezed == q ? _self.q : q // ignore: cast_nullable_to_non_nullable
as String?,dosageForm: freezed == dosageForm ? _self.dosageForm : dosageForm // ignore: cast_nullable_to_non_nullable
as String?,genericId: freezed == genericId ? _self.genericId : genericId // ignore: cast_nullable_to_non_nullable
as int?,manufacturerId: freezed == manufacturerId ? _self.manufacturerId : manufacturerId // ignore: cast_nullable_to_non_nullable
as int?,categoryId: freezed == categoryId ? _self.categoryId : categoryId // ignore: cast_nullable_to_non_nullable
as int?,limit: null == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int,
  ));
}

}


/// Adds pattern-matching-related methods to [MedicineSearchQuery].
extension MedicineSearchQueryPatterns on MedicineSearchQuery {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _MedicineSearchQuery value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _MedicineSearchQuery() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _MedicineSearchQuery value)  $default,){
final _that = this;
switch (_that) {
case _MedicineSearchQuery():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _MedicineSearchQuery value)?  $default,){
final _that = this;
switch (_that) {
case _MedicineSearchQuery() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String? q,  String? dosageForm,  int? genericId,  int? manufacturerId,  int? categoryId,  int limit)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _MedicineSearchQuery() when $default != null:
return $default(_that.q,_that.dosageForm,_that.genericId,_that.manufacturerId,_that.categoryId,_that.limit);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String? q,  String? dosageForm,  int? genericId,  int? manufacturerId,  int? categoryId,  int limit)  $default,) {final _that = this;
switch (_that) {
case _MedicineSearchQuery():
return $default(_that.q,_that.dosageForm,_that.genericId,_that.manufacturerId,_that.categoryId,_that.limit);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String? q,  String? dosageForm,  int? genericId,  int? manufacturerId,  int? categoryId,  int limit)?  $default,) {final _that = this;
switch (_that) {
case _MedicineSearchQuery() when $default != null:
return $default(_that.q,_that.dosageForm,_that.genericId,_that.manufacturerId,_that.categoryId,_that.limit);case _:
  return null;

}
}

}

/// @nodoc


class _MedicineSearchQuery implements MedicineSearchQuery {
  const _MedicineSearchQuery({this.q, this.dosageForm, this.genericId, this.manufacturerId, this.categoryId, this.limit = 20});
  

@override final  String? q;
@override final  String? dosageForm;
@override final  int? genericId;
@override final  int? manufacturerId;
@override final  int? categoryId;
@override@JsonKey() final  int limit;

/// Create a copy of MedicineSearchQuery
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$MedicineSearchQueryCopyWith<_MedicineSearchQuery> get copyWith => __$MedicineSearchQueryCopyWithImpl<_MedicineSearchQuery>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _MedicineSearchQuery&&(identical(other.q, q) || other.q == q)&&(identical(other.dosageForm, dosageForm) || other.dosageForm == dosageForm)&&(identical(other.genericId, genericId) || other.genericId == genericId)&&(identical(other.manufacturerId, manufacturerId) || other.manufacturerId == manufacturerId)&&(identical(other.categoryId, categoryId) || other.categoryId == categoryId)&&(identical(other.limit, limit) || other.limit == limit));
}


@override
int get hashCode {
    return Object.hash(runtimeType,q,dosageForm,genericId,manufacturerId,categoryId,limit);
}

@override
String toString() {
    return 'MedicineSearchQuery(q: $q, dosageForm: $dosageForm, genericId: $genericId, manufacturerId: $manufacturerId, categoryId: $categoryId, limit: $limit)';
}


}

/// @nodoc
abstract mixin class _$MedicineSearchQueryCopyWith<$Res> implements $MedicineSearchQueryCopyWith<$Res> {
  factory _$MedicineSearchQueryCopyWith(_MedicineSearchQuery value, $Res Function(_MedicineSearchQuery) _then) = __$MedicineSearchQueryCopyWithImpl;
@override @useResult
$Res call({
 String? q, String? dosageForm, int? genericId, int? manufacturerId, int? categoryId, int limit
});




}
/// @nodoc
class __$MedicineSearchQueryCopyWithImpl<$Res>
    implements _$MedicineSearchQueryCopyWith<$Res> {
  __$MedicineSearchQueryCopyWithImpl(this._self, this._then);

  final _MedicineSearchQuery _self;
  final $Res Function(_MedicineSearchQuery) _then;

/// Create a copy of MedicineSearchQuery
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? q = freezed,Object? dosageForm = freezed,Object? genericId = freezed,Object? manufacturerId = freezed,Object? categoryId = freezed,Object? limit = null,}) {
  return _then(_MedicineSearchQuery(
q: freezed == q ? _self.q : q // ignore: cast_nullable_to_non_nullable
as String?,dosageForm: freezed == dosageForm ? _self.dosageForm : dosageForm // ignore: cast_nullable_to_non_nullable
as String?,genericId: freezed == genericId ? _self.genericId : genericId // ignore: cast_nullable_to_non_nullable
as int?,manufacturerId: freezed == manufacturerId ? _self.manufacturerId : manufacturerId // ignore: cast_nullable_to_non_nullable
as int?,categoryId: freezed == categoryId ? _self.categoryId : categoryId // ignore: cast_nullable_to_non_nullable
as int?,limit: null == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}

// dart format on
