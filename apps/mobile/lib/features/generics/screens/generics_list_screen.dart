import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../browse/widgets/browse_list_view.dart';
import '../models/generic.dart';
import '../providers/generics_providers.dart';

/// Every generic, filterable by name.
class GenericsListScreen extends ConsumerWidget {
  const GenericsListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      appBar: AppBar(title: const Text('Generics')),
      body: BrowseListView<Generic>(
        items: ref.watch(genericsListProvider),
        nameOf: (g) => g.name,
        subtitleOf: (g) => g.description,
        onTap: (g) => context.push('/generics/${g.id}'),
        onRetry: () => ref.invalidate(genericsListProvider),
        emptyMessage: 'No generics yet.',
        filterHint: 'Filter generics',
      ),
    );
  }
}
