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
  ///
  /// A [header] that is already known (the medicine's name and pills, from
  /// the list card) replaces the skeleton title and pills, laid out exactly
  /// where the loaded screen puts it, so nothing moves when the data lands.
  const DetailSkeleton.cards({super.key, this.header}) : _medicines = false;

  /// Header plus a list of medicine cards.
  const DetailSkeleton.medicines({super.key}) : _medicines = true, header = null;

  final bool _medicines;
  final Widget? header;

  @override
  Widget build(BuildContext context) {
    return Shimmer(
      child: ListView(
        key: const Key('detail-skeleton'),
        physics: const NeverScrollableScrollPhysics(),
        padding: header == null
            ? const EdgeInsets.all(DawaSpacing.lg)
            : const EdgeInsets.fromLTRB(DawaSpacing.lg, 0, DawaSpacing.lg, DawaSpacing.lg),
        children: [
          if (header case final header?) ...[
            header,
            const SizedBox(height: DawaSpacing.xl),
            const SkeletonBox(height: 48, radius: DawaRadius.lg),
          ] else ...[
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
          ],
          const SizedBox(height: DawaSpacing.xl),
          if (_medicines)
            for (var i = 0; i < 4; i++) ...[const MedicineSkeleton(), const SizedBox(height: DawaSpacing.sm)]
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
