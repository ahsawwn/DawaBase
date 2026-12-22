import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:uuid/uuid.dart';

/// Where the install's id is kept.
const deviceIdKey = 'device_id';

/// The anonymous id of this install, sent as `X-Device-Id` on every API
/// request (ADR-0007). It is not an account: it lets the API tell "the same
/// install" apart, for votes, delete-own and `isMine`.
///
/// Read once in `main()` and supplied with an override. Null until then
/// (tests, previews), in which case requests go without the header.
final deviceIdProvider = Provider<String?>((ref) => null);

/// The stored id, or a new UUID v4 that is stored for next time.
///
/// If storage fails, returns a fresh id that lasts only this session, so the
/// app still starts; the user just looks like a new install next time.
Future<String> getOrCreateDeviceId({SharedPreferences? prefs}) async {
  try {
    final store = prefs ?? await SharedPreferences.getInstance();
    final existing = store.getString(deviceIdKey);
    if (existing != null && existing.isNotEmpty) return existing;
    final created = const Uuid().v4();
    await store.setString(deviceIdKey, created);
    return created;
  } catch (_) {
    return const Uuid().v4();
  }
}
