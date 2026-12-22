import 'package:freezed_annotation/freezed_annotation.dart';

import '../../generics/models/medicine_summary.dart';

part 'category.freezed.dart';
part 'category.g.dart';

/// A therapeutic category as returned by `GET /v1/categories`.
@freezed
abstract class Category with _$Category {
  const factory Category({
    required int id,
    required String name,
    String? description,
  }) = _Category;

  factory Category.fromJson(Map<String, dynamic> json) =>
      _$CategoryFromJson(json);
}

/// A category with its medicines, from `GET /v1/categories/:id`.
@freezed
abstract class CategoryDetail with _$CategoryDetail {
  const factory CategoryDetail({
    required int id,
    required String name,
    String? description,
    required List<MedicineSummary> medicines,
  }) = _CategoryDetail;

  factory CategoryDetail.fromJson(Map<String, dynamic> json) =>
      _$CategoryDetailFromJson(json);
}
