import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../core/dio_client.dart';
import '../../../shared/relative_time.dart';
import '../../../shared/widgets/error_state.dart';
import '../../../shared/widgets/overline.dart';
import '../../../shared/widgets/skeleton_list.dart';
import '../models/prescription_comment.dart';
import '../models/prescription_detail.dart';
import '../models/prescription_transcription.dart';
import '../providers/prescriptions_providers.dart';
import '../widgets/disclaimer_banner.dart';
import '../widgets/prescription_image.dart';
import '../widgets/prescription_image_viewer.dart';
import '../widgets/reading_card.dart';

enum _MenuAction { addReading, delete }

/// One prescription: its photo, the disclaimer, the verified reading, the
/// other readings with votes, and comments.
class PrescriptionDetailScreen extends ConsumerWidget {
  const PrescriptionDetailScreen({super.key, required this.id});

  final int id;

  void _addReading(BuildContext context) => context.push('/prescriptions/$id/transcribe');

  Future<void> _delete(BuildContext context, WidgetRef ref) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete this prescription?'),
        content: const Text('The photo, its readings and comments are removed for everyone. This can\'t be undone.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Cancel')),
          FilledButton(
            key: const Key('confirm-delete'),
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
    if (confirmed != true || !context.mounted) return;
    final messenger = ScaffoldMessenger.of(context);
    try {
      await ref.read(prescriptionsRepositoryProvider).delete(id);
      ref.invalidate(prescriptionsFeedProvider);
      messenger.showSnackBar(const SnackBar(content: Text('Prescription deleted')));
      if (!context.mounted) return;
      if (context.canPop()) {
        context.pop();
      } else {
        context.go('/prescriptions');
      }
    } catch (e) {
      messenger.showSnackBar(SnackBar(content: Text(ApiException.from(e).message)));
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final detail = ref.watch(prescriptionDetailProvider(id));
    final isMine = detail.valueOrNull?.isMine ?? false;
    return Scaffold(
      appBar: AppBar(
        title: Text('Prescription #$id'),
        actions: [
          if (detail.hasValue)
            PopupMenuButton<_MenuAction>(
              key: const Key('detail-menu'),
              tooltip: 'More actions',
              onSelected: (action) => switch (action) {
                _MenuAction.addReading => _addReading(context),
                _MenuAction.delete => _delete(context, ref),
              },
              itemBuilder: (_) => [
                const PopupMenuItem(value: _MenuAction.addReading, child: Text('Add a reading')),
                if (isMine) const PopupMenuItem(value: _MenuAction.delete, child: Text('Delete')),
              ],
            ),
        ],
      ),
      body: detail.when(
        loading: () => const DetailSkeleton.cards(),
        error: (error, _) => ErrorState(
          error: error,
          onRetry: () => ref.invalidate(prescriptionDetailProvider(id)),
        ),
        data: (d) => RefreshIndicator(
          onRefresh: () async {
            refreshPrescription(ref, id);
            await ref.read(prescriptionDetailProvider(id).future);
          },
          child: _Body(detail: d, onAddReading: () => _addReading(context)),
        ),
      ),
    );
  }
}

class _Body extends ConsumerWidget {
  const _Body({required this.detail, required this.onAddReading});

  final PrescriptionDetail detail;
  final VoidCallback onAddReading;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    final d = detail;
    final imageUrl = ref.watch(prescriptionsRepositoryProvider).imageUrl(d.id);
    final readings = ref.watch(prescriptionTranscriptionsProvider(d.id));
    final comments = ref.watch(prescriptionCommentsProvider(d.id));
    final verifiedId = d.verifiedTranscription?.id;
    // Prefer the readings list's copy of the verified reading: it knows this
    // install's vote. The detail's copy is the fallback while it loads.
    final verified = readings.valueOrNull?.where((t) => t.id == verifiedId).firstOrNull ?? d.verifiedTranscription;

    return ListView(
      key: const Key('prescription-detail'),
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(DawaSpacing.lg, 0, DawaSpacing.lg, DawaSpacing.xxl),
      children: [
        Semantics(
          button: true,
          label: 'Prescription photo. Opens full screen to zoom.',
          excludeSemantics: true,
          onTap: () => PrescriptionImageViewer.open(context, url: imageUrl, disclaimer: d.disclaimer),
          child: GestureDetector(
            key: const Key('detail-image'),
            onTap: () => PrescriptionImageViewer.open(context, url: imageUrl, disclaimer: d.disclaimer),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(DawaRadius.lg),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxHeight: 320),
                child: SizedBox(
                  width: double.infinity,
                  height: 320,
                  child: PrescriptionImage(url: imageUrl, fit: BoxFit.contain),
                ),
              ),
            ),
          ),
        ),
        const SizedBox(height: DawaSpacing.md),
        DisclaimerBanner(text: d.disclaimer),
        const SizedBox(height: DawaSpacing.md),
        Text(
          [
            if (d.city case final city? when city.isNotEmpty) city,
            'Posted ${formatRelative(d.createdAt)}',
          ].join(' \u00B7 '),
          style: theme.textTheme.bodySmall?.copyWith(color: colors.textSecondary),
        ),
        if (d.notes case final notes? when notes.isNotEmpty) ...[
          const SizedBox(height: DawaSpacing.xs),
          Text('"$notes"', style: theme.textTheme.bodyMedium),
        ],
        if (verified != null) ...[
          const SizedBox(height: DawaSpacing.xl),
          _SectionTitle('Verified reading', color: colors.success),
          const SizedBox(height: DawaSpacing.sm),
          ReadingCard(prescriptionId: d.id, transcription: verified, verified: true),
        ],
        const SizedBox(height: DawaSpacing.xl),
        ..._readings(context, ref, readings, verifiedId),
        const SizedBox(height: DawaSpacing.xl),
        ..._comments(context, ref, comments),
      ],
    );
  }

  List<Widget> _readings(
    BuildContext context,
    WidgetRef ref,
    AsyncValue<List<PrescriptionTranscription>> readings,
    int? verifiedId,
  ) {
    if (detail.transcriptionCount == 0) {
      return [_NoReadings(onAddReading: onAddReading)];
    }
    return readings.when(
      loading: () => const [Center(child: Padding(padding: EdgeInsets.all(DawaSpacing.lg), child: CircularProgressIndicator()))],
      error: (error, _) => [
        _InlineError(
          message: "Couldn't load the readings.",
          onRetry: () => ref.invalidate(prescriptionTranscriptionsProvider(detail.id)),
        ),
      ],
      data: (all) {
        final others = all.where((t) => t.id != verifiedId).toList();
        if (others.isEmpty) return const [];
        return [
          _SectionTitle(verifiedId == null ? 'Readings (${others.length})' : 'Other readings (${others.length})'),
          const SizedBox(height: DawaSpacing.sm),
          for (final t in others) ...[
            ReadingCard(prescriptionId: detail.id, transcription: t),
            const SizedBox(height: DawaSpacing.sm),
          ],
        ];
      },
    );
  }

  List<Widget> _comments(BuildContext context, WidgetRef ref, AsyncValue<List<PrescriptionComment>> comments) {
    final count = comments.valueOrNull?.length ?? detail.commentsCount;
    return [
      _SectionTitle('Comments ($count)'),
      const SizedBox(height: DawaSpacing.sm),
      ...comments.when(
        loading: () => const [Center(child: Padding(padding: EdgeInsets.all(DawaSpacing.lg), child: CircularProgressIndicator()))],
        error: (error, _) => [
          _InlineError(
            message: "Couldn't load the comments.",
            onRetry: () => ref.invalidate(prescriptionCommentsProvider(detail.id)),
          ),
        ],
        data: (list) => list.isEmpty
            ? [
                Text(
                  'No comments yet.',
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: DawaColors.of(context).textSecondary),
                ),
              ]
            : [for (final c in list) _CommentTile(comment: c)],
      ),
    ];
  }
}

class _SectionTitle extends StatelessWidget {
  const _SectionTitle(this.text, {this.color});

  final String text;
  final Color? color;

  @override
  Widget build(BuildContext context) => Semantics(
        header: true,
        child: color == null
            ? Overline(text)
            : Text(
                text.toUpperCase(),
                style: Theme.of(context).textTheme.labelSmall?.copyWith(color: color, fontWeight: FontWeight.w700),
              ),
      );
}

class _NoReadings extends StatelessWidget {
  const _NoReadings({required this.onAddReading});

  final VoidCallback onAddReading;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    return Container(
      key: const Key('no-readings'),
      padding: const EdgeInsets.all(DawaSpacing.xl),
      decoration: BoxDecoration(color: colors.surface2, borderRadius: BorderRadius.circular(DawaRadius.lg)),
      child: Column(
        children: [
          Icon(Icons.edit_note, size: 32, color: colors.textTertiary),
          const SizedBox(height: DawaSpacing.sm),
          Text(
            'No readings yet. Be the first to read this prescription.',
            textAlign: TextAlign.center,
            style: theme.textTheme.bodyMedium,
          ),
          const SizedBox(height: DawaSpacing.lg),
          FilledButton.icon(
            key: const Key('add-first-reading'),
            onPressed: onAddReading,
            icon: const Icon(Icons.edit_outlined),
            label: const Text('Add a reading'),
          ),
        ],
      ),
    );
  }
}

class _CommentTile extends StatelessWidget {
  const _CommentTile({required this.comment});

  final PrescriptionComment comment;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: DawaSpacing.sm),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(Icons.chat_bubble_outline, size: 18, color: colors.textTertiary),
          const SizedBox(width: DawaSpacing.sm),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(comment.text, style: theme.textTheme.bodyMedium),
                const SizedBox(height: 2),
                Text(
                  [if (comment.isMine) 'You', formatRelative(comment.createdAt)].join(' \u00B7 '),
                  style: theme.textTheme.bodySmall?.copyWith(color: colors.textTertiary),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _InlineError extends StatelessWidget {
  const _InlineError({required this.message, required this.onRetry});

  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) => Row(
        children: [
          Expanded(child: Text(message, style: TextStyle(color: Theme.of(context).colorScheme.error))),
          TextButton(onPressed: onRetry, child: const Text('Retry')),
        ],
      );
}
