import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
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
    final lines = details.whereType<String>().where((d) => d.isNotEmpty);
    return StaggeredEntrance(
      child: ListView(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(name, style: theme.textTheme.headlineSmall),
                for (final line in lines) ...[
                  const SizedBox(height: 4),
                  Text(line, style: theme.textTheme.bodyMedium),
                ],
              ],
            ),
          ),
          const Divider(),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 4),
            child: Text(
              medicines.isEmpty ? sectionTitle : '$sectionTitle (${medicines.length})',
              style: theme.textTheme.titleMedium,
            ),
          ),
          if (medicines.isEmpty)
            Padding(
              padding: const EdgeInsets.all(24),
              child: Text(
                emptyMessage,
                textAlign: TextAlign.center,
                style: theme.textTheme.bodyLarge?.copyWith(color: theme.colorScheme.outline),
              ),
            )
          else
            for (final (i, m) in medicines.indexed)
              Padding(
                padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, 0, DawaSpacing.lg, DawaSpacing.sm),
                child: StaggeredItem(
                  index: i,
                  child: MedicineSummaryTile(medicine: m),
                ),
              ),
        ],
      ),
    );
  }
}
