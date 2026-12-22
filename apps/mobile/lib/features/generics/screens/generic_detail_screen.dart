import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/dio_client.dart';
import '../../../shared/widgets/error_view.dart';
import '../../browse/widgets/browse_detail_view.dart';
import '../providers/generics_providers.dart';

/// One generic and the brands that contain it.
class GenericDetailScreen extends ConsumerWidget {
  const GenericDetailScreen({super.key, required this.id});

  final int id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final generic = ref.watch(genericDetailProvider(id));
    return Scaffold(
      appBar: AppBar(title: Text(generic.valueOrNull?.name ?? 'Generic')),
      body: generic.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, _) => ErrorView(
          message: ApiException.from(error).message,
          onRetry: () => ref.invalidate(genericDetailProvider(id)),
        ),
        data: (g) => BrowseDetailView(
          name: g.name,
          details: [g.description],
          sectionTitle: 'Brands containing this generic',
          medicines: g.medicines,
          emptyMessage: 'No medicines with this generic yet.',
        ),
      ),
    );
  }
}
