import 'package:dawabase/shared/widgets/staggered_entrance.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

/// A list of [count] 30px rows, tall enough on the 800px test screen to
/// show 26 of them at once.
Widget _list(int count) => MaterialApp(
      home: Scaffold(
        body: StaggeredEntrance(
          child: ListView.builder(
            itemCount: count,
            itemExtent: 30,
            itemBuilder: (_, i) => StaggeredItem(index: i, child: Text('Item $i')),
          ),
        ),
      ),
    );

bool _animates(String text) =>
    find.ancestor(of: find.text(text), matching: find.byType(Animate)).evaluate().isNotEmpty;

/// The opacity of the item's own fade, not of any route transition above.
double _opacity(WidgetTester tester, String text) {
  final animate = find.ancestor(of: find.text(text), matching: find.byType(Animate));
  return tester.widget<FadeTransition>(find.descendant(of: animate, matching: find.byType(FadeTransition))).opacity.value;
}

void main() {
  testWidgets('the first 12 items animate in; later ones appear at once', (tester) async {
    await tester.pumpWidget(_list(40));
    for (var i = 0; i < 12; i++) {
      expect(_animates('Item $i'), isTrue, reason: 'Item $i');
    }
    for (var i = 12; i < 26; i++) {
      expect(_animates('Item $i'), isFalse, reason: 'Item $i');
    }
    await tester.pumpAndSettle();
    expect(_opacity(tester, 'Item 11'), 1);
  });

  testWidgets('each item starts 40ms after the one before', (tester) async {
    await tester.pumpWidget(_list(40));
    expect(_opacity(tester, 'Item 0'), 0);
    // Step in 10ms frames and note when items 0 and 3 first show.
    int? first0, first3;
    for (var ms = 10; ms <= 400 && first3 == null; ms += 10) {
      await tester.pump(const Duration(milliseconds: 10));
      if (first0 == null && _opacity(tester, 'Item 0') > 0) first0 = ms;
      if (first3 == null && _opacity(tester, 'Item 3') > 0) first3 = ms;
    }
    expect(first0, isNotNull);
    expect(first3, isNotNull);
    // Three steps of 40ms apart, give or take one 10ms frame.
    expect(first3! - first0!, inInclusiveRange(110, 130), reason: 'item 0 at ${first0}ms, item 3 at ${first3}ms');
    await tester.pumpAndSettle();
  });

  testWidgets('items scrolled into view later do not animate', (tester) async {
    await tester.pumpWidget(_list(80));
    await tester.pumpAndSettle();
    await tester.drag(find.byType(ListView), const Offset(0, -1500));
    await tester.pump();
    expect(find.text('Item 60'), findsOneWidget);
    expect(_animates('Item 60'), isFalse);
    // Scrolling back rebuilds the first items; they don't replay.
    await tester.drag(find.byType(ListView), const Offset(0, 3000));
    await tester.pump();
    expect(_animates('Item 0'), isFalse);
  });

  testWidgets('with reduce motion on, nothing animates', (tester) async {
    tester.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(
      disableAnimations: true,
    );
    addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
    await tester.pumpWidget(_list(40));
    expect(find.byType(Animate), findsNothing);
    expect(find.text('Item 0'), findsOneWidget);
  });

  testWidgets('an item outside a StaggeredEntrance does not animate', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: StaggeredItem(index: 0, child: Text('Alone'))));
    expect(find.byType(Animate), findsNothing);
  });
}
