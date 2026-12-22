import 'package:dawabase/core/theme.dart';
import 'package:dawabase/shared/widgets/medicine_skeleton.dart';
import 'package:dawabase/shared/widgets/skeleton.dart';
import 'package:dawabase/shared/widgets/skeleton_list.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

Future<void> _pump(WidgetTester tester, Widget child, {ThemeData? theme}) async {
  await tester.pumpWidget(MaterialApp(theme: theme ?? lightTheme, home: Scaffold(body: child)));
  // The shimmer repeats forever, so a fixed pump rather than pumpAndSettle.
  await tester.pump(const Duration(milliseconds: 500));
}

void main() {
  testWidgets('SkeletonList renders six medicine placeholders', (tester) async {
    await _pump(tester, const SkeletonList());
    expect(find.byKey(const Key('skeleton-list')), findsOneWidget);
    expect(find.byType(MedicineSkeleton), findsNWidgets(6));
    expect(tester.takeException(), isNull);
  });

  testWidgets('SkeletonList.rows renders browse row placeholders', (tester) async {
    await _pump(tester, const SkeletonList.rows(count: 3));
    expect(find.byType(ListRowSkeleton), findsNWidgets(3));
    expect(find.byType(MedicineSkeleton), findsNothing);
  });

  testWidgets('MedicineSkeleton is the height of a medicine card, with three lines', (tester) async {
    await _pump(tester, const Shimmer(child: MedicineSkeleton()));
    final size = tester.getSize(find.byKey(const Key('medicine-skeleton')));
    expect(size.height, MedicineSkeleton.height);
    expect(size.height, 92);
    final lines = find.descendant(of: find.byType(MedicineSkeleton), matching: find.byType(SkeletonBox));
    expect(tester.widgetList<SkeletonBox>(lines).map((b) => b.height), [18, 13, 11]);
  });

  testWidgets('DetailSkeleton.cards draws a known header in place of the title placeholder', (tester) async {
    await _pump(tester, const DetailSkeleton.cards(header: Text('Axesom')));
    expect(find.byKey(const Key('detail-skeleton')), findsOneWidget);
    expect(find.text('Axesom'), findsOneWidget);
  });

  testWidgets('the shimmer runs, and stops when reduce motion is turned on', (tester) async {
    await _pump(tester, const SkeletonList());
    expect(tester.state<ShimmerState>(find.byType(Shimmer)).isAnimating, isTrue);
    expect(find.byType(ShaderMask), findsWidgets);

    tester.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
    await _pump(tester, const SkeletonList());
    expect(tester.state<ShimmerState>(find.byType(Shimmer)).isAnimating, isFalse);
    expect(find.byType(ShaderMask), findsNothing);
    await tester.pumpAndSettle(); // nothing left animating
  });

  testWidgets('skeleton boxes take their color from the theme, light and dark', (tester) async {
    Color boxColor() {
      final container = tester.widget<Container>(
        find.descendant(of: find.byType(SkeletonBox), matching: find.byType(Container)).first,
      );
      return (container.decoration! as BoxDecoration).color!;
    }

    await _pump(tester, const SkeletonBox(height: 20));
    final light = boxColor();
    await _pump(tester, const SkeletonBox(height: 20), theme: darkTheme);
    final dark = boxColor();
    expect(light, lightTheme.colorScheme.surfaceContainerHighest);
    expect(dark, darkTheme.colorScheme.surfaceContainerHighest);
    expect(light, isNot(dark));
  });
}
