import 'package:dawabase/core/device_id.dart';
import 'package:dawabase/core/dio_client.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

final _uuidV4 = RegExp(r'^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$');

void main() {
  group('getOrCreateDeviceId', () {
    test('creates a UUID v4 once, stores it, and returns it after', () async {
      SharedPreferences.setMockInitialValues({});
      final first = await getOrCreateDeviceId();
      expect(first, matches(_uuidV4));
      expect((await SharedPreferences.getInstance()).getString(deviceIdKey), first);
      expect(await getOrCreateDeviceId(), first);
    });

    test('keeps an id that is already stored', () async {
      SharedPreferences.setMockInitialValues({deviceIdKey: 'stored-device-id'});
      expect(await getOrCreateDeviceId(), 'stored-device-id');
    });
  });

  group('createDioClient', () {
    test('sends X-Device-Id on every request when given one', () {
      final dio = createDioClient(baseUrl: 'http://localhost', deviceId: 'abc-device-id');
      expect(dio.options.headers['X-Device-Id'], 'abc-device-id');
    });

    test('sends no X-Device-Id without one', () {
      final dio = createDioClient(baseUrl: 'http://localhost');
      expect(dio.options.headers.containsKey('X-Device-Id'), isFalse);
    });
  });
}
