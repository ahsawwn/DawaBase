import 'package:dawabase/core/dio_client.dart';
import 'package:dawabase/core/theme.dart';
import 'package:dawabase/shared/widgets/empty_state.dart';
import 'package:dawabase/shared/widgets/error_state.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

Future<void> _pump(WidgetTester tester, Widget child) =>
    tester.pumpWidget(MaterialApp(theme: lightTheme, home: Scaffold(body: child)));

void main() {
  group('EmptyState', () {
    testWidgets('renders its icon, title and message', (tester) async {
      await _pump(
        tester,
        const EmptyState(icon: Icons.filter_list_off, title: 'No medicines found', message: 'Try a different name.'),
      );
      expect(find.byIcon(Icons.filter_list_off), findsOneWidget);
      expect(find.text('No medicines found'), findsOneWidget);
      expect(find.text('Try a different name.'), findsOneWidget);
      expect(find.byType(FilledButton), findsNothing);
    });

    testWidgets('defaults to the search_off icon and shows no message when none is given', (tester) async {
      await _pump(tester, const EmptyState(title: 'No generics yet.'));
      expect(find.byIcon(Icons.search_off), findsOneWidget);
      expect(find.text('No generics yet.'), findsOneWidget);
    });

    testWidgets('shows a call to action that fires', (tester) async {
      var taps = 0;
      await _pump(tester, EmptyState(title: 'Nothing here', actionLabel: 'Clear filters', onAction: () => taps++));
      await tester.tap(find.widgetWithText(FilledButton, 'Clear filters'));
      expect(taps, 1);
    });

    testWidgets('hides the call to action without a handler', (tester) async {
      await _pump(tester, const EmptyState(title: 'Nothing here', actionLabel: 'Clear filters'));
      expect(find.text('Clear filters'), findsNothing);
    });
  });

  group('ErrorState', () {
    final cases = {
      'NETWORK': (Icons.wifi_off, "Can't connect", "Couldn't reach the server. Check your connection."),
      'TIMEOUT': (Icons.hourglass_empty, 'Taking too long', 'The server is taking too long. Try again.'),
      'NOT_FOUND': (Icons.search_off, 'Not found', 'Medicine with id 9 not found'),
      'INTERNAL_ERROR': (Icons.error_outline, 'Something went wrong', 'Medicine with id 9 not found'),
    };
    for (final MapEntry(key: code, value: (icon, title, message)) in cases.entries) {
      testWidgets('$code shows "$title" and its message', (tester) async {
        await _pump(
          tester,
          ErrorState(error: ApiException(code: code, message: 'Medicine with id 9 not found'), onRetry: () {}),
        );
        expect(find.byIcon(icon), findsOneWidget);
        expect(find.text(title), findsOneWidget);
        expect(find.text(message), findsOneWidget);
      });
    }

    testWidgets('an error that is not an ApiException still gets a friendly title', (tester) async {
      await _pump(tester, ErrorState(error: StateError('boom'), onRetry: () {}));
      expect(find.text('Something went wrong'), findsOneWidget);
    });

    testWidgets('Retry calls onRetry', (tester) async {
      var retries = 0;
      await _pump(
        tester,
        ErrorState(error: const ApiException(code: 'NETWORK', message: 'x'), onRetry: () => retries++),
      );
      await tester.tap(find.text('Retry'));
      await tester.pump();
      expect(retries, 1);
    });
  });
}
