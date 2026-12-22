import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../shared/widgets/empty_state.dart';
import '../../../shared/widgets/overline.dart';
import '../../../shared/widgets/staggered_entrance.dart';
import '../../generics/models/medicine_summary.dart';
import '../../generics/widgets/medicine_summary_tile.dart';

/// The body of a generic, category or manufacturer detail screen: a header,
/// then the medicines under it.
class BrowseDetailView extends StatelessWidget {
  const BrowseDetailView({
    super.key,
    required this.name,
    this.details = const [],
    required this.sectionTitle,
    required this.medicines,
    required this.emptyMessage,
  });

  final String name;

  /// Lines under the name, such as a description or country. Null and empty
  /// entries are skipped.
  final List<String?> details;

  /// Heading above the medicines, e.g. "Brands containing this generic".
  final String sectionTitle;
  final List<MedicineSummary> medicines;

  /// Shown instead of the list when [medicines] is empty.
  final String emptyMessage;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    final lines = details.whereType<String>().where((d) => d.isNotEmpty);
    return StaggeredEntrance(
      child: ListView(
        // Top padding matches DetailSkeleton.medicines, so the header doesn't
        // move when the data replaces the skeleton.
        padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, DawaSpacing.lg, DawaSpacing.lg, DawaSpacing.xl),
        children: [
          Text(name, style: theme.textTheme.headlineSmall),
          for (final line in lines) ...[
            const SizedBox(height: DawaSpacing.xs),
            Text(line, style: theme.textTheme.bodyMedium?.copyWith(color: colors.textSecondary)),
          ],
          const SizedBox(height: DawaSpacing.xl),
          Overline(medicines.isEmpty ? sectionTitle : '$sectionTitle (${medicines.length})'),
          const SizedBox(height: DawaSpacing.sm),
          if (medicines.isEmpty)
            EmptyState(icon: Icons.medication_outlined, title: emptyMessage)
          else
            for (final (i, m) in medicines.indexed)
              Padding(
                padding: const EdgeInsets.only(bottom: DawaSpacing.sm),
                child: StaggeredItem(index: i, child: MedicineSummaryTile(medicine: m)),
              ),
        ],
      ),
    );
  }
}
