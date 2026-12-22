import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../shared/widgets/empty_state.dart';
import '../../../shared/widgets/error_state.dart';
import '../../../shared/widgets/skeleton_list.dart';
import '../../medicines/screens/medicine_search_screen.dart' show DosageFormChip;
import '../models/prescription.dart';
import '../providers/prescriptions_providers.dart';
import '../widgets/disclaimer_banner.dart';
import '../widgets/prescription_card.dart';

/// The Prescriptions tab: the newest community prescriptions, filtered by
/// how far their reading has got, with an Upload button.
class PrescriptionsFeedScreen extends ConsumerWidget {
  const PrescriptionsFeedScreen({super.key});

  void _upload(BuildContext context) => context.push('/prescriptions/upload');

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final filter = ref.watch(prescriptionFeedFilterProvider);
    final feed = ref.watch(prescriptionsFeedProvider(filter));
    return Scaffold(
      appBar: AppBar(title: const Text('Prescriptions')),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _upload(context),
        icon: const Icon(Icons.add_a_photo_outlined),
        label: const Text('Upload'),
      ),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, DawaSpacing.sm, DawaSpacing.lg, 0),
            child: DisclaimerBanner(text: feed.valueOrNull?.disclaimer ?? prescriptionDisclaimer),
          ),
          const SizedBox(height: DawaSpacing.xs),
          const _FilterChips(),
          Expanded(
            child: feed.when(
              loading: () => const SkeletonList.rows(),
              error: (error, _) => ErrorState(
                error: error,
                onRetry: () => ref.invalidate(prescriptionsFeedProvider(filter)),
              ),
              data: (page) => page.items.isEmpty
                  ? _empty(context, filter)
                  : RefreshIndicator(
                      onRefresh: () => ref.refresh(prescriptionsFeedProvider(filter).future),
                      child: _list(ref, page),
                    ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _list(WidgetRef ref, PaginatedPrescriptions page) {
    final repo = ref.watch(prescriptionsRepositoryProvider);
    return ListView.separated(
      key: const Key('prescriptions-feed'),
      physics: const AlwaysScrollableScrollPhysics(),
      // Room at the bottom so the Upload button never covers the last card.
      padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, DawaSpacing.sm, DawaSpacing.lg, 96),
      itemCount: page.items.length,
      separatorBuilder: (_, _) => const SizedBox(height: DawaSpacing.sm),
      itemBuilder: (context, i) {
        final p = page.items[i];
        return PrescriptionCard(prescription: p, imageUrl: repo.imageUrl(p.id));
      },
    );
  }

  Widget _empty(BuildContext context, PrescriptionFeedFilter filter) => switch (filter) {
        PrescriptionFeedFilter.all => EmptyState(
            icon: Icons.receipt_long_outlined,
            title: 'No prescriptions yet',
            message: 'Post a prescription you can\'t read, and the community will help.',
            actionLabel: 'Upload the first one',
            onAction: () => _upload(context),
          ),
        PrescriptionFeedFilter.needsReading => const EmptyState(
            icon: Icons.task_alt,
            title: 'Nothing needs reading',
            message: 'Every prescription has a verified reading.',
          ),
        PrescriptionFeedFilter.verified => const EmptyState(
            icon: Icons.receipt_long_outlined,
            title: 'No verified readings yet',
            message: 'Open a prescription and help read it.',
          ),
      };
}

class _FilterChips extends ConsumerWidget {
  const _FilterChips();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final selected = ref.watch(prescriptionFeedFilterProvider);
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.lg - DawaSpacing.xs),
      child: Row(
        children: [
          for (final f in PrescriptionFeedFilter.values)
            DosageFormChip(
              label: f.label,
              semanticsLabel: f == PrescriptionFeedFilter.all ? 'Show all prescriptions' : 'Show ${f.label.toLowerCase()}',
              selected: f == selected,
              onTap: () => ref.read(prescriptionFeedFilterProvider.notifier).state = f,
            ),
        ],
      ),
    );
  }
}
