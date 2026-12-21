import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/dio_client.dart';
import '../../../shared/widgets/empty_view.dart';
import '../../../shared/widgets/error_view.dart';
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
      body: results.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, _) => ErrorView(
          message: ApiException.from(error).message,
          onRetry: () => ref.invalidate(medicineSearchResultsProvider),
        ),
        data: (page) {
          if (page.items.isEmpty) {
            return const EmptyView(message: 'No medicines found. Try a different search.');
          }
          final showCount = page.total > page.items.length;
          // TODO(phase-6): "Load more" — fetch the next offset and append.
          // Phase 5 shows the first page only.
          return ListView.separated(
            itemCount: page.items.length + (showCount ? 1 : 0),
            separatorBuilder: (_, _) => const Divider(height: 1),
            itemBuilder: (context, i) {
              if (i == page.items.length) {
                return Padding(
                  padding: const EdgeInsets.all(16),
                  child: Text(
                    '${page.items.length} of ${page.total}',
                    textAlign: TextAlign.center,
                    style: theme.textTheme.bodySmall,
                  ),
                );
              }
              return MedicineListTile(medicine: page.items[i]);
            },
          );
        },
      ),
    );
  }
}
