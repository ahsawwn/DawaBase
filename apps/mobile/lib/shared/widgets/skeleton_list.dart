import 'package:material_ui/material_ui.dart';

import '../../core/design_tokens.dart';
import 'medicine_skeleton.dart';
import 'skeleton.dart';

/// A shimmering column of placeholder cards, shown while a list loads.
class SkeletonList extends StatelessWidget {
  /// Medicine-card placeholders (search results, medicines in a detail).
  const SkeletonList({super.key, this.count = 6}) : _rows = false;

  /// Browse-row placeholders (generic, category, manufacturer lists).
  const SkeletonList.rows({super.key, this.count = 8}) : _rows = true;

  final int count;
  final bool _rows;

  @override
  Widget build(BuildContext context) {
    return Shimmer(
      child: ListView.separated(
        key: const Key('skeleton-list'),
        physics: const NeverScrollableScrollPhysics(),
        padding: const EdgeInsets.all(DawaSpacing.lg),
        itemCount: count,
        separatorBuilder: (_, _) => const SizedBox(height: DawaSpacing.sm),
        itemBuilder: (_, _) => _rows ? const ListRowSkeleton() : const MedicineSkeleton(),
      ),
    );
  }
}

/// A shimmering placeholder for a detail screen: a header, then either
/// content cards (medicine detail) or medicine cards (generic, category and
/// manufacturer details).
class DetailSkeleton extends StatelessWidget {
  /// Header plus three content cards.
  const DetailSkeleton.cards({super.key}) : _medicines = false;

  /// Header plus a list of medicine cards.
  const DetailSkeleton.medicines({super.key}) : _medicines = true;

  final bool _medicines;

  @override
  Widget build(BuildContext context) {
    return Shimmer(
      child: ListView(
        key: const Key('detail-skeleton'),
        physics: const NeverScrollableScrollPhysics(),
        padding: const EdgeInsets.all(DawaSpacing.lg),
        children: [
          const FractionallySizedBox(
            alignment: Alignment.centerLeft,
            widthFactor: 0.6,
            child: SkeletonBox(height: 28, radius: DawaRadius.md),
          ),
          const SizedBox(height: DawaSpacing.md),
          const Row(
            children: [
              SkeletonBox(width: 72, height: 28, radius: DawaRadius.pill),
              SizedBox(width: DawaSpacing.sm),
              SkeletonBox(width: 88, height: 28, radius: DawaRadius.pill),
            ],
          ),
          const SizedBox(height: DawaSpacing.xl),
          if (_medicines)
            for (var i = 0; i < 4; i++) ...[
              const MedicineSkeleton(),
              const SizedBox(height: DawaSpacing.sm),
            ]
          else
            for (final h in const [160.0, 96.0, 128.0]) ...[
              SkeletonBox(height: h, radius: DawaRadius.lg),
              const SizedBox(height: DawaSpacing.lg),
            ],
        ],
      ),
    );
  }
}
