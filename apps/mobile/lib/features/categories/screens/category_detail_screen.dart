import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../shared/widgets/error_state.dart';
import '../../../shared/widgets/skeleton_list.dart';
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
      // No title: the name is the header, as on the medicine detail screen.
      appBar: AppBar(),
      body: category.when(
        loading: () => const DetailSkeleton.medicines(),
        error: (error, _) => ErrorState(
          error: error,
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
