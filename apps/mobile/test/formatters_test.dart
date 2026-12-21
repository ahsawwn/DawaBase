import 'package:dawabase/shared/formatters.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('formatDate', () {
    // Midday UTC is the same calendar day in every time zone from UTC-11 to UTC+11.
    test('formats an ISO timestamp as yyyy-MM-dd', () {
      expect(formatDate('2026-03-07T12:00:00.000Z'), '2026-03-07');
    });

    test('returns null for missing or invalid input', () {
      expect(formatDate(null), isNull);
      expect(formatDate('not a date'), isNull);
    });
  });

  group('formatPricePkr', () {
    test('formats to two decimals', () {
      expect(formatPricePkr('245.5'), 'Rs. 245.50');
      expect(formatPricePkr('12'), 'Rs. 12.00');
    });

    test('shows an unparseable price as sent, and null as null', () {
      expect(formatPricePkr('n/a'), 'Rs. n/a');
      expect(formatPricePkr(null), isNull);
      expect(formatPricePkr(''), isNull);
    });
  });
}
