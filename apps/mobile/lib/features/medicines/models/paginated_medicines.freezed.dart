// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'paginated_medicines.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$PaginatedMedicines {

 List<Medicine> get items; int get total; int get limit; int get offset; bool get hasMore;
/// Create a copy of PaginatedMedicines
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PaginatedMedicinesCopyWith<PaginatedMedicines> get copyWith => _$PaginatedMedicinesCopyWithImpl<PaginatedMedicines>(this as PaginatedMedicines, _$identity);

  /// Serializes this PaginatedMedicines to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PaginatedMedicines;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PaginatedMedicines&&const DeepCollectionEquality().equals(other.items, _this.items)&&(identical(other.total, _this.total) || other.total == _this.total)&&(identical(other.limit, _this.limit) || other.limit == _this.limit)&&(identical(other.offset, _this.offset) || other.offset == _this.offset)&&(identical(other.hasMore, _this.hasMore) || other.hasMore == _this.hasMore));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PaginatedMedicines;
  return Object.hash(runtimeType,const DeepCollectionEquality().hash(_this.items),_this.total,_this.limit,_this.offset,_this.hasMore);
}

@override
String toString() {
  final _this = this as PaginatedMedicines;
  return 'PaginatedMedicines(items: ${_this.items}, total: ${_this.total}, limit: ${_this.limit}, offset: ${_this.offset}, hasMore: ${_this.hasMore})';
}


}

/// @nodoc
abstract mixin class $PaginatedMedicinesCopyWith<$Res>  {
  factory $PaginatedMedicinesCopyWith(PaginatedMedicines value, $Res Function(PaginatedMedicines) _then) = _$PaginatedMedicinesCopyWithImpl;
@useResult
$Res call({
 List<Medicine> items, int total, int limit, int offset, bool hasMore
});




}
/// @nodoc
class _$PaginatedMedicinesCopyWithImpl<$Res>
    implements $PaginatedMedicinesCopyWith<$Res> {
  _$PaginatedMedicinesCopyWithImpl(this._self, this._then);

  final PaginatedMedicines _self;
  final $Res Function(PaginatedMedicines) _then;

/// Create a copy of PaginatedMedicines
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? items = null,Object? total = null,Object? limit = null,Object? offset = null,Object? hasMore = null,}) {
  return _then(PaginatedMedicines(
items: null == items ? _self.items : items // ignore: cast_nullable_to_non_nullable
as List<Medicine>,total: null == total ? _self.total : total // ignore: cast_nullable_to_non_nullable
as int,limit: null == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int,offset: null == offset ? _self.offset : offset // ignore: cast_nullable_to_non_nullable
as int,hasMore: null == hasMore ? _self.hasMore : hasMore // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [PaginatedMedicines].
extension PaginatedMedicinesPatterns on PaginatedMedicines {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PaginatedMedicines value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PaginatedMedicines() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PaginatedMedicines value)  $default,){
final _that = this;
switch (_that) {
case _PaginatedMedicines():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PaginatedMedicines value)?  $default,){
final _that = this;
switch (_that) {
case _PaginatedMedicines() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( List<Medicine> items,  int total,  int limit,  int offset,  bool hasMore)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PaginatedMedicines() when $default != null:
return $default(_that.items,_that.total,_that.limit,_that.offset,_that.hasMore);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( List<Medicine> items,  int total,  int limit,  int offset,  bool hasMore)  $default,) {final _that = this;
switch (_that) {
case _PaginatedMedicines():
return $default(_that.items,_that.total,_that.limit,_that.offset,_that.hasMore);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( List<Medicine> items,  int total,  int limit,  int offset,  bool hasMore)?  $default,) {final _that = this;
switch (_that) {
case _PaginatedMedicines() when $default != null:
return $default(_that.items,_that.total,_that.limit,_that.offset,_that.hasMore);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _PaginatedMedicines implements PaginatedMedicines {
  const _PaginatedMedicines({required  List<Medicine> items, required this.total, required this.limit, required this.offset, required this.hasMore}): _items = items;
  factory _PaginatedMedicines.fromJson(Map<String, dynamic> json) => _$PaginatedMedicinesFromJson(json);

 final  List<Medicine> _items;
@override List<Medicine> get items {
  if (_items is EqualUnmodifiableListView) return _items;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_items);
}

@override final  int total;
@override final  int limit;
@override final  int offset;
@override final  bool hasMore;

/// Create a copy of PaginatedMedicines
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PaginatedMedicinesCopyWith<_PaginatedMedicines> get copyWith => __$PaginatedMedicinesCopyWithImpl<_PaginatedMedicines>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PaginatedMedicinesToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PaginatedMedicines&&const DeepCollectionEquality().equals(other.items, _items)&&(identical(other.total, total) || other.total == total)&&(identical(other.limit, limit) || other.limit == limit)&&(identical(other.offset, offset) || other.offset == offset)&&(identical(other.hasMore, hasMore) || other.hasMore == hasMore));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,const DeepCollectionEquality().hash(_items),total,limit,offset,hasMore);
}

@override
String toString() {
    return 'PaginatedMedicines(items: $items, total: $total, limit: $limit, offset: $offset, hasMore: $hasMore)';
}


}

/// @nodoc
abstract mixin class _$PaginatedMedicinesCopyWith<$Res> implements $PaginatedMedicinesCopyWith<$Res> {
  factory _$PaginatedMedicinesCopyWith(_PaginatedMedicines value, $Res Function(_PaginatedMedicines) _then) = __$PaginatedMedicinesCopyWithImpl;
@override @useResult
$Res call({
 List<Medicine> items, int total, int limit, int offset, bool hasMore
});




}
/// @nodoc
class __$PaginatedMedicinesCopyWithImpl<$Res>
    implements _$PaginatedMedicinesCopyWith<$Res> {
  __$PaginatedMedicinesCopyWithImpl(this._self, this._then);

  final _PaginatedMedicines _self;
  final $Res Function(_PaginatedMedicines) _then;

/// Create a copy of PaginatedMedicines
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? items = null,Object? total = null,Object? limit = null,Object? offset = null,Object? hasMore = null,}) {
  return _then(_PaginatedMedicines(
items: null == items ? _self._items : items // ignore: cast_nullable_to_non_nullable
as List<Medicine>,total: null == total ? _self.total : total // ignore: cast_nullable_to_non_nullable
as int,limit: null == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int,offset: null == offset ? _self.offset : offset // ignore: cast_nullable_to_non_nullable
as int,hasMore: null == hasMore ? _self.hasMore : hasMore // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}

// dart format on
