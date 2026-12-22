import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../core/dio_client.dart';
import '../../../shared/formatters.dart';
import '../../generics/models/medicine_summary.dart';
import '../../medicines/models/medicine_preview.dart';
import '../models/prescription_transcription.dart';
import '../models/transcription_confidence.dart';
import '../providers/prescriptions_providers.dart';

/// One reading of a prescription: the text, how sure its reader was, the
/// medicines it names, and (for readings not yet verified) votes and a
/// Verify button.
class ReadingCard extends StatelessWidget {
  const ReadingCard({
    super.key,
    required this.prescriptionId,
    required this.transcription,
    this.verified = false,
    this.onVerify,
  });

  final int prescriptionId;
  final PrescriptionTranscription transcription;

  /// The prescription's verified reading: shown with who-and-when instead of
  /// votes.
  final bool verified;

  /// Shows "Verify this reading" when given and the reading isn't this
  /// install's own.
  final VoidCallback? onVerify;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = DawaColors.of(context);
    final t = transcription;
    return Card(
      key: Key('reading-${t.id}'),
      child: Padding(
        padding: const EdgeInsets.all(DawaSpacing.lg),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                ConfidenceBadge(confidence: t.confidence),
                if (t.isMine) ...[
                  const SizedBox(width: DawaSpacing.sm),
                  Text('Your reading', style: theme.textTheme.labelSmall?.copyWith(color: colors.textTertiary)),
                ],
              ],
            ),
            const SizedBox(height: DawaSpacing.md),
            SelectableText(t.text, style: verified ? theme.textTheme.bodyLarge : theme.textTheme.bodyMedium),
            if (t.medicines.isNotEmpty) ...[
              const SizedBox(height: DawaSpacing.md),
              MedicineChips(medicines: t.medicines),
            ],
            if (verified) ...[
              const SizedBox(height: DawaSpacing.md),
              Text(
                [
                  'Verified by the community',
                  ?formatDate(t.verifiedAt?.toUtc().toIso8601String()),
                ].join(' \u00B7 '),
                style: theme.textTheme.bodySmall?.copyWith(color: colors.textTertiary),
              ),
            ] else ...[
              const SizedBox(height: DawaSpacing.sm),
              // A Wrap, so on a narrow card (or with large text) the Verify
              // button moves under the votes instead of overflowing.
              Wrap(
                alignment: WrapAlignment.spaceBetween,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  VoteControls(prescriptionId: prescriptionId, transcription: t),
                  if (onVerify != null && !t.isMine)
                    TextButton.icon(
                      key: Key('verify-${t.id}'),
                      onPressed: onVerify,
                      icon: const Icon(Icons.verified_outlined, size: 18),
                      label: const Text('Verify this reading'),
                    ),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// "High confidence" and so on, on a tint. The words are always shown, so
/// the level never depends on color alone.
class ConfidenceBadge extends StatelessWidget {
  const ConfidenceBadge({super.key, required this.confidence});

  final TranscriptionConfidence confidence;

  @override
  Widget build(BuildContext context) {
    final colors = DawaColors.of(context);
    final dark = Theme.of(context).brightness == Brightness.dark;
    final color = switch (confidence) {
      TranscriptionConfidence.high => colors.success,
      TranscriptionConfidence.medium => colors.info,
      TranscriptionConfidence.low => colors.warning,
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: DawaSpacing.sm, vertical: 2),
      decoration: BoxDecoration(
        color: color.withValues(alpha: dark ? 0.18 : 0.08),
        borderRadius: BorderRadius.circular(DawaRadius.pill),
      ),
      child: Text(
        '${confidence.label} confidence',
        style: Theme.of(context).textTheme.labelSmall?.copyWith(color: color, fontWeight: FontWeight.w600),
      ),
    );
  }
}

/// The medicines a reading names, as chips that open the medicine.
class MedicineChips extends StatelessWidget {
  const MedicineChips({super.key, required this.medicines, this.onRemove});

  final List<MedicineSummary> medicines;

  /// When given, each chip gets a remove button instead of opening the
  /// medicine (the add-reading form).
  final void Function(MedicineSummary)? onRemove;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: DawaSpacing.sm,
      runSpacing: DawaSpacing.sm,
      children: [
        for (final m in medicines)
          if (onRemove case final remove?)
            InputChip(
              key: Key('medicine-chip-${m.id}'),
              label: Text('${m.name} ${m.strength}'),
              onDeleted: () => remove(m),
              deleteButtonTooltipMessage: 'Remove ${m.name}',
            )
          else
            ActionChip(
              key: Key('medicine-chip-${m.id}'),
              avatar: const Icon(Icons.medication_outlined, size: 18),
              label: Text('${m.name} ${m.strength}'),
              tooltip: 'Open ${m.name}',
              onPressed: () => context.push(
                '/medicine/${m.id}',
                extra: MedicinePreview(id: m.id, name: m.name, strength: m.strength, dosageForm: m.dosageForm),
              ),
            ),
      ],
    );
  }
}

/// ▲ count ▼. The arrow matching this install's vote is highlighted. Its
/// author can't vote on a reading, so both arrows are off for one's own.
class VoteControls extends ConsumerStatefulWidget {
  const VoteControls({super.key, required this.prescriptionId, required this.transcription});

  final int prescriptionId;
  final PrescriptionTranscription transcription;

  @override
  ConsumerState<VoteControls> createState() => _VoteControlsState();
}

class _VoteControlsState extends ConsumerState<VoteControls> {
  bool _busy = false;

  Future<void> _vote(int value) async {
    final t = widget.transcription;
    // There is no "unvote": tapping your current vote again changes nothing.
    if (_busy || t.myVote == value) return;
    HapticFeedback.selectionClick();
    setState(() => _busy = true);
    try {
      await ref.read(prescriptionsRepositoryProvider).vote(t.id, value);
      ref.invalidate(prescriptionTranscriptionsProvider(widget.prescriptionId));
      ref.invalidate(prescriptionDetailProvider(widget.prescriptionId));
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(ApiException.from(e).message)));
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.transcription;
    final scheme = Theme.of(context).colorScheme;
    final colors = DawaColors.of(context);
    final enabled = !t.isMine && !_busy;
    Widget arrow({required int value, required IconData icon, required String label}) {
      final selected = t.myVote == value;
      return Semantics(
        button: true,
        selected: selected,
        enabled: enabled,
        label: label,
        excludeSemantics: true,
        onTap: enabled ? () => _vote(value) : null,
        child: IconButton(
          key: Key('vote-${value > 0 ? 'up' : 'down'}-${t.id}'),
          onPressed: enabled ? () => _vote(value) : null,
          isSelected: selected,
          icon: Icon(icon),
          color: selected ? scheme.primary : colors.textSecondary,
          tooltip: t.isMine ? 'You can\'t vote on your own reading' : label,
        ),
      );
    }

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        arrow(value: 1, icon: Icons.arrow_upward_rounded, label: 'Vote up reading'),
        Semantics(
          label: '${t.voteCount} votes',
          excludeSemantics: true,
          child: Text(
            '${t.voteCount}',
            key: Key('vote-count-${t.id}'),
            style: Theme.of(context).textTheme.titleSmall,
          ),
        ),
        arrow(value: -1, icon: Icons.arrow_downward_rounded, label: 'Vote down reading'),
      ],
    );
  }
}
