import 'package:material_ui/material_ui.dart';

import '../../core/design_tokens.dart';
import 'skeleton.dart';

/// A placeholder shaped like a medicine card: name, strength · form, maker.
class MedicineSkeleton extends StatelessWidget {
  const MedicineSkeleton({super.key});

  /// Height of the card, so lists of skeletons and real cards line up.
  static const double height = 92;

  @override
  Widget build(BuildContext context) {
    return Card(
      key: const Key('medicine-skeleton'),
      child: const SizedBox(
        height: height,
        child: Padding(
          padding: EdgeInsets.symmetric(horizontal: DawaSpacing.lg, vertical: DawaSpacing.md),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              FractionallySizedBox(widthFactor: 0.55, child: SkeletonBox(height: 18)),
              SizedBox(height: DawaSpacing.sm),
              FractionallySizedBox(widthFactor: 0.35, child: SkeletonBox(height: 13)),
              SizedBox(height: DawaSpacing.sm),
              FractionallySizedBox(widthFactor: 0.45, child: SkeletonBox(height: 11)),
            ],
          ),
        ),
      ),
    );
  }
}

/// A placeholder shaped like a browse list row: icon square, name, subtitle.
class ListRowSkeleton extends StatelessWidget {
  const ListRowSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    return const Card(
      child: Padding(
        padding: EdgeInsets.all(DawaSpacing.lg),
        child: Row(
          children: [
            SkeletonBox(width: 40, height: 40, radius: DawaRadius.md),
            SizedBox(width: DawaSpacing.md),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  FractionallySizedBox(widthFactor: 0.5, child: SkeletonBox(height: 16)),
                  SizedBox(height: DawaSpacing.sm),
                  FractionallySizedBox(widthFactor: 0.75, child: SkeletonBox(height: 12)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
