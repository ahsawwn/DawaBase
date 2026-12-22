import 'package:dio/dio.dart';

import '../../../core/dio_client.dart';
import '../models/prescription.dart';
import '../models/prescription_comment.dart';
import '../models/prescription_detail.dart';
import '../models/prescription_status.dart';
import '../models/prescription_transcription.dart';
import '../models/transcription_confidence.dart';

/// Reads and writes community prescription readings (ADR-0007).
///
/// Writes need the `X-Device-Id` header, which the app's Dio client sends.
/// Every method throws [ApiException] on failure, never a raw [DioException].
class PrescriptionsRepository {
  PrescriptionsRepository(this._dio);

  final Dio _dio;

  /// Uploads a photo (JPEG or PNG, at most 5 MB). The caller must have had
  /// the user confirm that personal details are cropped or blurred.
  Future<CreatedPrescription> upload(
    String imagePath, {
    String? city,
    String? notes,
  }) =>
      _guard(() async {
        final png = imagePath.toLowerCase().endsWith('.png');
        final form = FormData.fromMap({
          // The API checks the declared type, so set it rather than letting
          // Dio send application/octet-stream.
          'image': await MultipartFile.fromFile(
            imagePath,
            filename: png ? 'prescription.png' : 'prescription.jpg',
            contentType: DioMediaType('image', png ? 'png' : 'jpeg'),
          ),
          if (city != null && city.trim().isNotEmpty) 'city': city.trim(),
          if (notes != null && notes.trim().isNotEmpty) 'notes': notes.trim(),
        });
        final res = await _dio.post<Map<String, dynamic>>('/v1/prescriptions', data: form);
        return CreatedPrescription.fromJson(res.data!);
      });

  Future<PaginatedPrescriptions> list({
    PrescriptionStatus? status,
    String? city,
    int limit = 20,
    int offset = 0,
  }) =>
      _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>(
          '/v1/prescriptions',
          queryParameters: {
            'status': ?status?.apiValue,
            if (city != null && city.isNotEmpty) 'city': city,
            'limit': limit,
            'offset': offset,
          },
        );
        return PaginatedPrescriptions.fromJson(res.data!);
      });

  Future<PrescriptionDetail> detail(int id) => _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>('/v1/prescriptions/$id');
        return PrescriptionDetail.fromJson(res.data!);
      });

  /// All readings, best first (`top`) or newest first (`new`), each with
  /// this install's vote.
  Future<List<PrescriptionTranscription>> transcriptions(int id, {String sort = 'top'}) =>
      _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>(
          '/v1/prescriptions/$id/transcriptions',
          queryParameters: {'sort': sort, 'limit': 100},
        );
        return _items(res.data!, PrescriptionTranscription.fromJson);
      });

  Future<PrescriptionTranscription> createTranscription(
    int id, {
    required String text,
    required TranscriptionConfidence confidence,
    List<int> medicineIds = const [],
  }) =>
      _guard(() async {
        final res = await _dio.post<Map<String, dynamic>>(
          '/v1/prescriptions/$id/transcriptions',
          data: {
            'text': text,
            'confidence': confidence.apiValue,
            if (medicineIds.isNotEmpty) 'medicineIds': medicineIds,
          },
        );
        return PrescriptionTranscription.fromJson(res.data!);
      });

  /// [vote] is 1 (up) or -1 (down). Voting again replaces the earlier vote.
  Future<VoteResult> vote(int transcriptionId, int vote) => _guard(() async {
        final res = await _dio.post<Map<String, dynamic>>(
          '/v1/transcriptions/$transcriptionId/vote',
          data: {'vote': vote},
        );
        return VoteResult.fromJson(res.data!);
      });

  /// Marks the reading as the verified one. Returns it as now stored.
  Future<PrescriptionTranscription> verify(int transcriptionId) => _guard(() async {
        final res = await _dio.post<Map<String, dynamic>>('/v1/transcriptions/$transcriptionId/verify');
        return PrescriptionTranscription.fromJson(res.data!['transcription'] as Map<String, dynamic>);
      });

  /// Deletes this install's own upload.
  Future<void> delete(int id) => _guard(() => _dio.delete<void>('/v1/prescriptions/$id'));

  Future<void> report(int id, String reason) => _guard(
        () => _dio.post<void>('/v1/prescriptions/$id/report', data: {'reason': reason}),
      );

  /// Comments, oldest first.
  Future<List<PrescriptionComment>> comments(int id) => _guard(() async {
        final res = await _dio.get<Map<String, dynamic>>(
          '/v1/prescriptions/$id/comments',
          queryParameters: {'limit': 100},
        );
        return _items(res.data!, PrescriptionComment.fromJson);
      });

  Future<PrescriptionComment> addComment(int id, String text) => _guard(() async {
        final res = await _dio.post<Map<String, dynamic>>(
          '/v1/prescriptions/$id/comments',
          data: {'text': text},
        );
        return PrescriptionComment.fromJson(res.data!);
      });

  /// Where the prescription's JPEG is served.
  String imageUrl(int id) => '${_dio.options.baseUrl}/v1/prescriptions/$id/image';

  static List<T> _items<T>(Map<String, dynamic> data, T Function(Map<String, dynamic>) fromJson) =>
      (data['items'] as List).map((e) => fromJson(e as Map<String, dynamic>)).toList();

  Future<T> _guard<T>(Future<T> Function() call) async {
    try {
      return await call();
    } on DioException catch (e) {
      throw ApiException.from(e);
    }
  }
}
