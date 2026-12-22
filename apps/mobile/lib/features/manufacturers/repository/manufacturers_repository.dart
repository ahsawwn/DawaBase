import 'package:dio/dio.dart';

import '../../../core/dio_client.dart';
import '../models/manufacturer.dart';

/// Reads manufacturers from the DawaBase API.
///
/// Every method throws [ApiException] on failure, never a raw [DioException].
class ManufacturersRepository {
  ManufacturersRepository(this._dio);

  final Dio _dio;

  /// All manufacturers. The API returns every row in one page.
  Future<List<Manufacturer>> list() => _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>('/v1/manufacturers');
        final items = (res.data!['items'] as List).cast<Map<String, dynamic>>();
        return items.map(Manufacturer.fromJson).toList();
      });

  Future<ManufacturerDetail> getById(int id) => _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>('/v1/manufacturers/$id');
        return ManufacturerDetail.fromJson(res.data!);
      });

  Future<T> _guard<T>(Future<T> Function() call) async {
    try {
      return await call();
    } on DioException catch (e) {
      throw ApiException.from(e);
    }
  }
}
