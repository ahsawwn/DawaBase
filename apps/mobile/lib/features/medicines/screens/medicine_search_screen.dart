import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../shared/utils/dosage_form_format.dart';
import '../../../shared/widgets/empty_state.dart';
import '../../../shared/widgets/error_state.dart';
import '../../../shared/widgets/skeleton_list.dart';
import '../../../shared/widgets/staggered_entrance.dart';
import '../providers/medicines_providers.dart';
import '../widgets/medicine_list_tile.dart';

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

  void _clear() {
    _controller.clear();
    _onChanged('');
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
          preferredSize: const Size.fromHeight(48 + DawaSpacing.md),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, 0, DawaSpacing.lg, DawaSpacing.md),
            child: _SearchField(controller: _controller, onChanged: _onChanged, onClear: _clear),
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
                      padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, DawaSpacing.xs, DawaSpacing.lg, 0),
                      child: Text(
                        'Showing ${page.items.length} of ${page.total} '
                        '${page.total == 1 ? 'medicine' : 'medicines'}',
                        style: theme.textTheme.bodySmall?.copyWith(fontSize: 12),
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

/// The search box: a filled pill with a search icon, and a clear button
/// while there is text. 48dp tall, growing only for very large text.
class _SearchField extends StatelessWidget {
  const _SearchField({required this.controller, required this.onChanged, required this.onClear});

  final TextEditingController controller;
  final ValueChanged<String> onChanged;
  final VoidCallback onClear;

  @override
  Widget build(BuildContext context) {
    // Fill, pill shape and the 1.5px focused border come from the theme's
    // InputDecorationTheme.
    // Rebuilt on every change so the clear button exists only while there is
    // text: an empty suffix would still reserve 48dp and cut off the hint.
    return ValueListenableBuilder<TextEditingValue>(
      valueListenable: controller,
      builder: (context, value, _) => ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 48),
        child: TextField(
          controller: controller,
          onChanged: onChanged,
          textInputAction: TextInputAction.search,
          textAlignVertical: TextAlignVertical.center,
          decoration: InputDecoration(
            hintText: 'Search medicines, generics, or brands',
            // 14px so the whole hint fits on a 360dp-wide phone.
            hintStyle: Theme.of(context).textTheme.bodyMedium?.copyWith(color: DawaColors.of(context).textTertiary),
            prefixIcon: const Icon(Icons.search),
            contentPadding: EdgeInsets.zero,
            suffixIcon: value.text.isEmpty
                ? null
                : IconButton(tooltip: 'Clear search', icon: const Icon(Icons.close), onPressed: onClear),
          ),
        ),
      ),
    );
  }
}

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
    // Sized by its chips rather than a fixed height, so large text grows
    // the row instead of clipping the labels.
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      // Each chip has DawaSpacing.xs either side, so this lines the first
      // pill up with the search bar's edge at DawaSpacing.lg.
      padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.lg - DawaSpacing.xs),
      child: Row(
        children: [
          DosageFormChip(label: 'All', selected: selected == null, onTap: () => _select(ref, null)),
          for (final form in searchDosageForms)
            DosageFormChip(
              label: humanDosageForm(form),
              selected: selected == form,
              onTap: () => _select(ref, selected == form ? null : form),
            ),
        ],
      ),
    );
  }
}

/// One dosage form filter: a pill that turns teal when selected, fading
/// between the two over 200ms.
///
/// The visible pill is 36dp tall, but the tap target is at least 48dp
/// tall; both grow with large text.
class DosageFormChip extends StatelessWidget {
  const DosageFormChip({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
    this.semanticsLabel,
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;

  /// Overrides [semanticLabel], for chips that aren't dosage forms (the
  /// prescription feed's filters).
  final String? semanticsLabel;

  static const _duration = Duration(milliseconds: 200);

  /// What a screen reader says, e.g. "Filter by Tablet" (plus "selected"
  /// from the selected flag). "All" isn't a form, so it reads "Show all
  /// dosage forms".
  String get semanticLabel =>
      semanticsLabel ?? (label == 'All' ? 'Show all dosage forms' : 'Filter by $label');

  void _tap() {
    HapticFeedback.selectionClick();
    onTap();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;
    final colors = DawaColors.of(context);
    return Semantics(
      button: true,
      // The selected flag makes screen readers add "selected" themselves.
      selected: selected,
      label: semanticLabel,
      onTap: _tap,
      excludeSemantics: true,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: _tap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 48),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.xs, vertical: 6),
            child: AnimatedContainer(
              duration: _duration,
              curve: Curves.easeOut,
              decoration: ShapeDecoration(
                color: selected ? scheme.primary : colors.surface2,
                shape: const StadiumBorder(),
              ),
              child: Material(
                type: MaterialType.transparency,
                child: InkWell(
                  customBorder: const StadiumBorder(),
                  onTap: _tap,
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.lg, vertical: DawaSpacing.sm),
                    child: AnimatedDefaultTextStyle(
                      duration: _duration,
                      curve: Curves.easeOut,
                      style: theme.textTheme.labelLarge!.copyWith(
                        color: selected ? scheme.onPrimary : colors.textSecondary,
                      ),
                      child: Text(label),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
