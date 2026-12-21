import 'dart:convert';
import 'dart:typed_data';

import 'package:dawabase/core/dio_client.dart';
import 'package:dawabase/features/medicines/models/medicine_search_query.dart';
import 'package:dawabase/features/medicines/providers/medicines_providers.dart';
import 'package:dawabase/features/medicines/repository/medicines_repository.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

/// Answers every request with [status] and [body], and records the request.
class FakeAdapter implements HttpClientAdapter {
  FakeAdapter(this.status, this.body);

  final int status;
  final Object body;
  RequestOptions? last;

  @override
  Future<ResponseBody> fetch(RequestOptions options, Stream<Uint8List>? _, Future<void>? _) async {
    last = options;
    return ResponseBody.fromString(jsonEncode(body), status, headers: {
      Headers.contentTypeHeader: [Headers.jsonContentType],
      'x-request-id': ['req-test'],
    });
  }

  @override
  void close({bool force = false}) {}
}

const emptyPage = {'items': [], 'total': 0, 'limit': 20, 'offset': 0, 'hasMore': false};

MedicinesRepository repoWith(FakeAdapter adapter) =>
    MedicinesRepository(createDioClient(baseUrl: 'http://api.test')..httpClientAdapter = adapter);

void main() {
  group('MedicinesRepository', () {
    test('search sends only the parameters that are set', () async {
      final adapter = FakeAdapter(200, emptyPage);
      await repoWith(adapter).search(q: 'pan', dosageForm: 'TABLET', offset: 20);
      expect(adapter.last!.path, '/v1/medicines');
      expect(adapter.last!.queryParameters,
          {'q': 'pan', 'dosageForm': 'TABLET', 'limit': 20, 'offset': 20});
    });

    test('search leaves out an empty q', () async {
      final adapter = FakeAdapter(200, emptyPage);
      await repoWith(adapter).search(q: '');
      expect(adapter.last!.queryParameters.containsKey('q'), isFalse);
    });

    test('failures surface as ApiException', () async {
      final adapter = FakeAdapter(404, {
        'error': {'code': 'NOT_FOUND', 'message': 'Medicine 9 not found', 'status': 404},
        'requestId': 'req-9',
      });
      await expectLater(
        repoWith(adapter).getById(9),
        throwsA(isA<ApiException>()
            .having((e) => e.code, 'code', 'NOT_FOUND')
            .having((e) => e.requestId, 'requestId', 'req-9')),
      );
    });
  });

  group('debouncedSearchQueryProvider', () {
    test('waits until the text has been stable, then emits the last value', () async {
      final container = ProviderContainer();
      addTearDown(container.dispose);
      final seen = <String?>[];
      container.listen(debouncedSearchQueryProvider, (_, next) => seen.add(next.q));
      final raw = container.read(medicineSearchQueryProvider.notifier);

      for (final text in ['p', 'pa', 'pan']) {
        raw.state = raw.state.copyWith(q: text);
        await Future<void>.delayed(const Duration(milliseconds: 50));
      }
      expect(seen, isEmpty);

      await Future<void>.delayed(searchDebounce + const Duration(milliseconds: 100));
      expect(seen, ['pan']);
    });

    test('applies filter changes without waiting', () {
      final container = ProviderContainer();
      addTearDown(container.dispose);
      container.listen(debouncedSearchQueryProvider, (_, _) {});
      container.read(medicineSearchQueryProvider.notifier).state =
          const MedicineSearchQuery(dosageForm: 'SYRUP');
      expect(container.read(debouncedSearchQueryProvider).dosageForm, 'SYRUP');
    });
  });
}
