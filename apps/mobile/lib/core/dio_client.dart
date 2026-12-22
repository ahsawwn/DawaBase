import 'dart:developer' as developer;

import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

import 'env.dart';

/// A failed API call, mapped from the API's error envelope
/// `{ error: { code, message, details, status }, requestId }` or from a
/// network failure.
class ApiException implements Exception {
  const ApiException({
    required this.code,
    required this.message,
    this.status,
    this.requestId,
  });

  /// API error code (e.g. `NOT_FOUND`), or `NETWORK`, `TIMEOUT`,
  /// `CANCELLED` or `UNKNOWN` for failures without a usable response.
  final String code;

  /// Human-readable message, safe to show in the UI.
  final String message;

  /// HTTP status, when the server responded.
  final int? status;

  /// The API's request id, to quote when reporting a problem.
  final String? requestId;

  /// Unwraps the [ApiException] that [createDioClient]'s error interceptor
  /// attaches to a [DioException]; any other error becomes `UNKNOWN`.
  factory ApiException.from(Object error) {
    if (error is ApiException) return error;
    if (error is DioException) return apiExceptionFromDio(error);
    return const ApiException(
      code: 'UNKNOWN',
      message: 'Something went wrong. Please try again.',
    );
  }

  @override
  String toString() =>
      'ApiException($code, status: $status, requestId: $requestId): $message';
}

// The production API runs on Render's free tier, which sleeps after ~15
// minutes idle. The first request after that waits for the container to
// start (30–60 s), so the timeouts are long enough to ride out a cold start
// instead of failing it.
const _connectTimeout = Duration(seconds: 30);
const _receiveTimeout = Duration(seconds: 60);
const _sendTimeout = Duration(seconds: 30);

/// Creates the app's HTTP client for the DawaBase API.
///
/// A [deviceId] is sent as `X-Device-Id` on every request (ADR-0007); the
/// API needs it for uploads, readings, votes, comments and reports.
Dio createDioClient({String baseUrl = apiBaseUrl, String? deviceId}) {
  final dio = Dio(
    BaseOptions(
      baseUrl: baseUrl,
      headers: {'X-Device-Id': ?deviceId},
      connectTimeout: _connectTimeout,
      receiveTimeout: _receiveTimeout,
      sendTimeout: _sendTimeout,
      responseType: ResponseType.json,
    ),
  );

  dio.interceptors.add(
    InterceptorsWrapper(
      onResponse: (response, handler) {
        final request = response.requestOptions;
        _debugLog(
          '${request.method} ${request.uri} → ${response.statusCode} '
          '(requestId: ${response.headers.value('x-request-id')})',
        );
        // Response bodies can be large and are only useful while developing.
        _debugLog('body: ${_truncate('${response.data}')}');
        handler.next(response);
      },
      onError: (error, handler) {
        final apiError = apiExceptionFromDio(error);
        _debugLog(
          '${error.requestOptions.method} ${error.requestOptions.uri} failed: '
          '$apiError',
        );
        handler.next(error.copyWith(error: apiError, message: apiError.message));
      },
    ),
  );

  return dio;
}

/// Maps a [DioException] to an [ApiException].
@visibleForTesting
ApiException apiExceptionFromDio(DioException error) {
  if (error.error is ApiException) return error.error! as ApiException;

  switch (error.type) {
    case DioExceptionType.connectionTimeout:
    case DioExceptionType.sendTimeout:
    case DioExceptionType.receiveTimeout:
    case DioExceptionType.transformTimeout:
      return const ApiException(
        code: 'TIMEOUT',
        message: 'The server took too long to respond. Please try again.',
      );
    case DioExceptionType.connectionError:
    case DioExceptionType.badCertificate:
      return const ApiException(
        code: 'NETWORK',
        message: 'Could not reach the server. Check your connection.',
      );
    case DioExceptionType.cancel:
      return const ApiException(code: 'CANCELLED', message: 'Request cancelled.');
    case DioExceptionType.badResponse:
      return _fromResponse(error.response);
    case DioExceptionType.unknown:
      // Usually a socket error raised before any response arrived.
      if (error.response != null) return _fromResponse(error.response);
      return const ApiException(
        code: 'NETWORK',
        message: 'Could not reach the server. Check your connection.',
      );
  }
}

ApiException _fromResponse(Response<dynamic>? response) {
  final status = response?.statusCode;
  final headerId = response?.headers.value('x-request-id');
  final data = response?.data;

  if (data is Map && data['error'] is Map) {
    final body = data['error'] as Map;
    final message = body['message'];
    final bodyStatus = body['status'];
    final requestId = data['requestId'];
    return ApiException(
      code: body['code'] is String ? body['code'] as String : 'HTTP_$status',
      message: message is String && message.isNotEmpty
          ? message
          : 'Request failed${status == null ? '' : ' ($status)'}.',
      status: bodyStatus is int ? bodyStatus : status,
      requestId: requestId is String ? requestId : headerId,
    );
  }

  return ApiException(
    code: status == null ? 'UNKNOWN' : 'HTTP_$status',
    message: 'Request failed${status == null ? '' : ' ($status)'}.',
    status: status,
    requestId: headerId,
  );
}

void _debugLog(String message) {
  if (kDebugMode) developer.log(message, name: 'dawabase.http');
}

String _truncate(String text, [int max = 500]) =>
    text.length <= max ? text : '${text.substring(0, max)}… (${text.length} chars)';
