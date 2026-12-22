import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../browse/widgets/browse_list_view.dart';
import '../models/manufacturer.dart';
import '../providers/manufacturers_providers.dart';

/// Every manufacturer, filterable by name.
class ManufacturersListScreen extends ConsumerWidget {
  const ManufacturersListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      appBar: AppBar(title: const Text('Manufacturers')),
      body: BrowseListView<Manufacturer>(
        items: ref.watch(manufacturersListProvider),
        nameOf: (m) => m.name,
        subtitleOf: (m) => m.country,
        onTap: (m) => context.push('/manufacturers/${m.id}'),
        onRetry: () => ref.invalidate(manufacturersListProvider),
        emptyMessage: 'No manufacturers yet.',
        filterHint: 'Filter manufacturers',
      ),
    );
  }
}
