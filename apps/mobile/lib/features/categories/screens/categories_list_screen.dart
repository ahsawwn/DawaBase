import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../browse/widgets/browse_list_view.dart';
import '../models/category.dart';
import '../providers/categories_providers.dart';

/// Every therapeutic category, filterable by name.
class CategoriesListScreen extends ConsumerWidget {
  const CategoriesListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      appBar: AppBar(title: const Text('Categories')),
      body: BrowseListView<Category>(
        items: ref.watch(categoriesListProvider),
        nameOf: (c) => c.name,
        subtitleOf: (c) => c.description,
        onTap: (c) => context.push('/categories/${c.id}'),
        onRetry: () => ref.invalidate(categoriesListProvider),
        emptyMessage: 'No categories yet.',
        filterHint: 'Filter categories',
      ),
    );
  }
}
