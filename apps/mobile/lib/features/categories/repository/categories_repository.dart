import 'package:dio/dio.dart';

import '../../../core/dio_client.dart';
import '../models/category.dart';

/// Reads categories from the DawaBase API.
///
/// Every method throws [ApiException] on failure, never a raw [DioException].
class CategoriesRepository {
  CategoriesRepository(this._dio);

  final Dio _dio;

  /// All categories. The API returns every row in one page.
  Future<List<Category>> list() => _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>('/v1/categories');
        final items = (res.data!['items'] as List).cast<Map<String, dynamic>>();
        return items.map(Category.fromJson).toList();
      });

  Future<CategoryDetail> getById(int id) => _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>('/v1/categories/$id');
        return CategoryDetail.fromJson(res.data!);
      });

  Future<T> _guard<T>(Future<T> Function() call) async {
    try {
      return await call();
    } on DioException catch (e) {
      throw ApiException.from(e);
    }
  }
}
