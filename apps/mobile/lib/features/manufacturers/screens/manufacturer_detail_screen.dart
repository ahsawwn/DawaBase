import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../shared/widgets/error_state.dart';
import '../../../shared/widgets/skeleton_list.dart';
import '../../browse/widgets/browse_detail_view.dart';
import '../providers/manufacturers_providers.dart';

/// One manufacturer and its products.
class ManufacturerDetailScreen extends ConsumerWidget {
  const ManufacturerDetailScreen({super.key, required this.id});

  final int id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final manufacturer = ref.watch(manufacturerDetailProvider(id));
    return Scaffold(
      // No title: the name is the header, as on the medicine detail screen.
      appBar: AppBar(),
      body: manufacturer.when(
        loading: () => const DetailSkeleton.medicines(),
        error: (error, _) => ErrorState(
          error: error,
          onRetry: () => ref.invalidate(manufacturerDetailProvider(id)),
        ),
        data: (m) => BrowseDetailView(
          name: m.name,
          details: [m.country],
          sectionTitle: 'Products',
          medicines: m.medicines,
          emptyMessage: 'No products from this manufacturer yet.',
        ),
      ),
    );
  }
}
