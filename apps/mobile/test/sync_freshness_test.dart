import 'package:dawabase/shared/sync_freshness.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  final now = DateTime.utc(2026, 12, 23, 12);
  String? label(DateTime synced) => syncFreshness(synced.toIso8601String(), now: now)?.label;

  test('recent syncs get a neutral badge', () {
    expect(label(now.subtract(const Duration(hours: 3))), 'Synced today');
    expect(label(now.subtract(const Duration(days: 1))), 'Synced 1 day ago');
    expect(label(now.subtract(const Duration(days: 6))), 'Synced 6 days ago');
    expect(syncFreshness(now.toIso8601String(), now: now)!.stale, isFalse);
  });

  test('no badge between 7 and 30 days', () {
    expect(label(now.subtract(const Duration(days: 7))), isNull);
    expect(label(now.subtract(const Duration(days: 30))), isNull);
  });

  test('older than 30 days is flagged as stale', () {
    final f = syncFreshness(now.subtract(const Duration(days: 45)).toIso8601String(), now: now)!;
    expect(f.label, 'Data may be stale (last synced 45 days ago)');
    expect(f.stale, isTrue);
  });

  test('no badge without a date', () {
    expect(syncFreshness(null), isNull);
    expect(syncFreshness('not a date'), isNull);
  });
}
