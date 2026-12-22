import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../shared/utils/dosage_form_format.dart';
import '../../../shared/widgets/empty_state.dart';
import '../../../shared/widgets/error_state.dart';
import '../../../shared/widgets/skeleton_list.dart';
import '../providers/medicines_providers.dart';
import '../widgets/medicine_list_tile.dart';
import '../../../shared/widgets/staggered_entrance.dart';

/// Search medicines by name, generic or manufacturer.
class MedicineSearchScreen extends ConsumerStatefulWidget {
  const MedicineSearchScreen({super.key});

  @override
  ConsumerState<MedicineSearchScreen> createState() => _MedicineSearchScreenState();
}

class _MedicineSearchScreenState extends ConsumerState<MedicineSearchScreen> {
  late final TextEditingController _controller;

  @override
  void initState() {
    super.initState();
    // Start from the stored query, so the text survives a trip to the detail screen.
    _controller = TextEditingController(text: ref.read(medicineSearchQueryProvider).q);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _onChanged(String text) {
    final query = ref.read(medicineSearchQueryProvider.notifier);
    query.state = query.state.copyWith(q: text);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final results = ref.watch(medicineSearchResultsProvider);

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('DawaBase'),
            Text('Search Pakistani medicines', style: theme.textTheme.bodySmall),
          ],
        ),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(64),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
            child: TextField(
              controller: _controller,
              onChanged: _onChanged,
              textInputAction: TextInputAction.search,
              decoration: const InputDecoration(
                hintText: 'Search by name, generic, or manufacturer',
                prefixIcon: Icon(Icons.search),
                border: OutlineInputBorder(),
                isDense: true,
              ),
            ),
          ),
        ),
      ),
      body: Column(
        children: [
          const DosageFormFilterBar(),
          Expanded(
            child: results.when(
              loading: () => const SkeletonList(),
              error: (error, _) => ErrorState(
                error: error,
                onRetry: () => ref.invalidate(medicineSearchResultsProvider),
              ),
              data: (page) {
                if (page.items.isEmpty) {
                  return const EmptyState(
                    title: 'No medicines found',
                    message: 'Try a different name, generic or dosage form.',
                  );
                }
                // TODO: "Load more" — fetch the next offset and append. Only
                // the first page is shown for now.
                return Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Padding(
                      padding: const EdgeInsets.fromLTRB(16, 4, 16, 4),
                      child: Text(
                        'Showing ${page.items.length} of ${page.total} '
                        '${page.total == 1 ? 'result' : 'results'}',
                        style: theme.textTheme.bodySmall,
                      ),
                    ),
                    Expanded(
                      child: StaggeredEntrance(
                        child: ListView.separated(
                        padding: const EdgeInsets.fromLTRB(
                          DawaSpacing.lg, DawaSpacing.sm, DawaSpacing.lg, DawaSpacing.xl),
                        itemCount: page.items.length,
                        separatorBuilder: (_, _) => const SizedBox(height: DawaSpacing.sm),
                        itemBuilder: (context, i) =>
                            StaggeredItem(index: i, child: MedicineListTile(medicine: page.items[i])),
                        ),
                      ),
                    ),
                  ],
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

/// The dosage forms offered as filter chips, in display order.
const searchDosageForms = [
  'TABLET',
  'CAPSULE',
  'SYRUP',
  'INJECTION',
  'INHALER',
  'CREAM',
  'DROPS',
  'SACHET',
  'SUSPENSION',
  'OTHER',
];

/// A horizontal row of dosage form chips: "All" plus [searchDosageForms].
/// One is selected at a time; tapping the selected form goes back to "All".
class DosageFormFilterBar extends ConsumerWidget {
  const DosageFormFilterBar({super.key});

  void _select(WidgetRef ref, String? form) {
    final query = ref.read(medicineSearchQueryProvider.notifier);
    query.state = query.state.copyWith(dosageForm: form);
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final selected = ref.watch(medicineSearchQueryProvider.select((q) => q.dosageForm));
    return SizedBox(
      height: 48,
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        children: [
          _FormChip(label: 'All', selected: selected == null, onTap: () => _select(ref, null)),
          for (final form in searchDosageForms)
            _FormChip(
              label: humanDosageForm(form),
              selected: selected == form,
              onTap: () => _select(ref, selected == form ? null : form),
            ),
        ],
      ),
    );
  }
}

class _FormChip extends StatelessWidget {
  const _FormChip({required this.label, required this.selected, required this.onTap});

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 4),
      child: FilterChip(
        label: Text(label),
        selected: selected,
        showCheckmark: false,
        selectedColor: scheme.primary,
        labelStyle: TextStyle(color: selected ? scheme.onPrimary : scheme.onSurfaceVariant),
        side: BorderSide(color: selected ? scheme.primary : scheme.outlineVariant),
        onSelected: (_) => onTap(),
      ),
    );
  }
}
