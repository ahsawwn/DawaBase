import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../../shared/widgets/error_state.dart';
import '../../../shared/widgets/skeleton_list.dart';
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
      // No title: the name is the header, as on the medicine detail screen.
      appBar: AppBar(),
      body: generic.when(
        loading: () => const DetailSkeleton.medicines(),
        error: (error, _) => ErrorState(
          error: error,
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
