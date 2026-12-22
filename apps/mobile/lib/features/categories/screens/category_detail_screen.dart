import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/dio_client.dart';
import '../../../shared/widgets/error_view.dart';
import '../../browse/widgets/browse_detail_view.dart';
import '../providers/categories_providers.dart';

/// One category and the medicines in it.
class CategoryDetailScreen extends ConsumerWidget {
  const CategoryDetailScreen({super.key, required this.id});

  final int id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final category = ref.watch(categoryDetailProvider(id));
    return Scaffold(
      appBar: AppBar(title: Text(category.valueOrNull?.name ?? 'Category')),
      body: category.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, _) => ErrorView(
          message: ApiException.from(error).message,
          onRetry: () => ref.invalidate(categoryDetailProvider(id)),
        ),
        data: (c) => BrowseDetailView(
          name: c.name,
          details: [c.description],
          sectionTitle: 'Medicines in this category',
          medicines: c.medicines,
          emptyMessage: 'No medicines in this category yet.',
        ),
      ),
    );
  }
}
