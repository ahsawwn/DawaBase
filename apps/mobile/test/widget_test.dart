import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:dawabase/main.dart';

void main() {
  testWidgets('HomeScreen shows coming soon message', (WidgetTester tester) async {
    await tester.pumpWidget(const ProviderScope(child: DawaBaseApp()));

    expect(find.text('DawaBase — coming soon'), findsOneWidget);
  });
}
