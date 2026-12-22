import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../shared/widgets/empty_state.dart';
import '../../../shared/widgets/error_state.dart';
import '../../../shared/widgets/nav_card.dart';
import '../../../shared/widgets/skeleton_list.dart';
import '../../../shared/widgets/staggered_entrance.dart';

/// The body of a browse list screen (generics, categories, manufacturers):
/// loading, error, empty, or the list with a name filter on top.
class BrowseListView<T> extends StatefulWidget {
  const BrowseListView({
    super.key,
    required this.items,
    required this.nameOf,
    required this.subtitleOf,
    required this.onTap,
    required this.onRetry,
    required this.emptyMessage,
    required this.filterHint,
  });

  final AsyncValue<List<T>> items;
  final String Function(T item) nameOf;
  final String? Function(T item) subtitleOf;
  final void Function(T item) onTap;
  final VoidCallback onRetry;

  /// Shown when the API returns no rows, e.g. "No generics yet."
  final String emptyMessage;

  /// Hint in the filter field, e.g. "Filter generics".
  final String filterHint;

  @override
  State<BrowseListView<T>> createState() => _BrowseListViewState<T>();
}

class _BrowseListViewState<T> extends State<BrowseListView<T>> {
  final _controller = TextEditingController();
  String _filter = '';

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return widget.items.when(
      loading: () => const SkeletonList.rows(),
      error: (error, _) => ErrorState(
        error: error,
        onRetry: widget.onRetry,
      ),
      data: (items) {
        if (items.isEmpty) return EmptyState(title: widget.emptyMessage);
        final needle = _filter.trim().toLowerCase();
        final shown = needle.isEmpty
            ? items
            : items.where((i) => widget.nameOf(i).toLowerCase().contains(needle)).toList();
        return Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, DawaSpacing.sm, DawaSpacing.lg, DawaSpacing.sm),
              child: TextField(
                controller: _controller,
                decoration: InputDecoration(
                  hintText: widget.filterHint,
                  prefixIcon: const Icon(Icons.filter_list),
                  suffixIcon: _filter.isEmpty
                      ? null
                      : IconButton(
                          tooltip: 'Clear',
                          icon: const Icon(Icons.clear),
                          onPressed: () {
                            _controller.clear();
                            setState(() => _filter = '');
                          },
                        ),
                ),
                onChanged: (value) => setState(() => _filter = value),
              ),
            ),
            Expanded(
              child: shown.isEmpty
                  ? EmptyState(
                      icon: Icons.filter_list_off,
                      title: 'Nothing matches "${_filter.trim()}".',
                    )
                  : StaggeredEntrance(
                      child: ListView.separated(
                        padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, DawaSpacing.sm, DawaSpacing.lg, DawaSpacing.xl),
                        itemCount: shown.length,
                        separatorBuilder: (_, _) => const SizedBox(height: DawaSpacing.sm),
                        itemBuilder: (context, index) {
                          final item = shown[index];
                          final subtitle = widget.subtitleOf(item);
                          return StaggeredItem(
                            index: index,
                            child: NavCard(
                              leading: NavCard.initialOf(widget.nameOf(item)),
                              title: widget.nameOf(item),
                              subtitle: subtitle,
                              onTap: () => widget.onTap(item),
                            ),
                          );
                        },
                      ),
                    ),
            ),
          ],
        );
      },
    );
  }
}
