import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/dio_client.dart';
import '../../../shared/widgets/error_view.dart';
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
      appBar: AppBar(title: Text(manufacturer.valueOrNull?.name ?? 'Manufacturer')),
      body: manufacturer.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, _) => ErrorView(
          message: ApiException.from(error).message,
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
