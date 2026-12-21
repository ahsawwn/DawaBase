import 'package:dawabase/core/dio_client.dart';
import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  final request = RequestOptions(path: '/v1/medicines/999');

  DioException badResponse(int status, Object? data, {String? requestIdHeader}) =>
      DioException(
        requestOptions: request,
        type: DioExceptionType.badResponse,
        response: Response(
          requestOptions: request,
          statusCode: status,
          data: data,
          headers: Headers.fromMap({
            if (requestIdHeader != null) 'x-request-id': [requestIdHeader],
          }),
        ),
      );

  test('maps the API error envelope', () {
    final e = apiExceptionFromDio(badResponse(404, {
      'error': {'code': 'NOT_FOUND', 'message': 'Medicine 999 not found', 'status': 404},
      'requestId': 'req-1',
    }));
    expect(e.code, 'NOT_FOUND');
    expect(e.message, 'Medicine 999 not found');
    expect(e.status, 404);
    expect(e.requestId, 'req-1');
  });

  test('falls back to HTTP status and the x-request-id header', () {
    final e = apiExceptionFromDio(badResponse(502, '<html>Bad Gateway</html>', requestIdHeader: 'req-2'));
    expect(e.code, 'HTTP_502');
    expect(e.status, 502);
    expect(e.requestId, 'req-2');
    expect(e.message, 'Request failed (502).');
  });

  test('maps timeouts to TIMEOUT', () {
    for (final type in [
      DioExceptionType.connectionTimeout,
      DioExceptionType.sendTimeout,
      DioExceptionType.receiveTimeout,
      DioExceptionType.transformTimeout,
    ]) {
      expect(apiExceptionFromDio(DioException(requestOptions: request, type: type)).code, 'TIMEOUT');
    }
  });

  test('maps connection failures to NETWORK', () {
    for (final type in [DioExceptionType.connectionError, DioExceptionType.unknown]) {
      final e = apiExceptionFromDio(DioException(requestOptions: request, type: type));
      expect(e.code, 'NETWORK');
      expect(e.status, isNull);
    }
  });

  test('ApiException.from unwraps the error attached by the interceptor', () {
    const attached = ApiException(code: 'NOT_FOUND', message: 'gone', status: 404);
    final wrapped = DioException(requestOptions: request, error: attached);
    expect(ApiException.from(wrapped), same(attached));
    expect(ApiException.from(StateError('x')).code, 'UNKNOWN');
  });
}
