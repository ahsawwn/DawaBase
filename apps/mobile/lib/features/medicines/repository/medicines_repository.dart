import 'package:dio/dio.dart';

import '../../../core/dio_client.dart';
import '../models/medicine.dart';
import '../models/paginated_medicines.dart';

/// Reads medicines from the DawaBase API.
///
/// Every method throws [ApiException] on failure, never a raw [DioException].
class MedicinesRepository {
  MedicinesRepository(this._dio);

  final Dio _dio;

  Future<PaginatedMedicines> search({
    String? q,
    int? genericId,
    int? manufacturerId,
    int? categoryId,
    String? dosageForm,
    int limit = 20,
    int offset = 0,
  }) =>
      _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>(
          '/v1/medicines',
          queryParameters: {
            if (q != null && q.isNotEmpty) 'q': q,
            'genericId': ?genericId,
            'manufacturerId': ?manufacturerId,
            'categoryId': ?categoryId,
            'dosageForm': ?dosageForm,
            'limit': limit,
            'offset': offset,
          },
        );
        return PaginatedMedicines.fromJson(res.data!);
      });

  Future<Medicine> getById(int id) => _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>('/v1/medicines/$id');
        return Medicine.fromJson(res.data!);
      });

  Future<T> _guard<T>(Future<T> Function() call) async {
    try {
      return await call();
    } on DioException catch (e) {
      throw ApiException.from(e);
    }
  }
}
