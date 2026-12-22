import 'package:dio/dio.dart';

import '../../../core/dio_client.dart';
import '../models/generic.dart';

/// Reads generics from the DawaBase API.
///
/// Every method throws [ApiException] on failure, never a raw [DioException].
class GenericsRepository {
  GenericsRepository(this._dio);

  final Dio _dio;

  /// All generics. The API returns every row in one page.
  Future<List<Generic>> list() => _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>('/v1/generics');
        final items = (res.data!['items'] as List).cast<Map<String, dynamic>>();
        return items.map(Generic.fromJson).toList();
      });

  Future<GenericDetail> getById(int id) => _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>('/v1/generics/$id');
        return GenericDetail.fromJson(res.data!);
      });

  Future<T> _guard<T>(Future<T> Function() call) async {
    try {
      return await call();
    } on DioException catch (e) {
      throw ApiException.from(e);
    }
  }
}
